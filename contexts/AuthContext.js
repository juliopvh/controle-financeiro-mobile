/*
  CONTEXTO DE AUTENTICACAO

  Guarda quem esta conectado nesta sessao. A sessao NAO e restaurada
  sozinha ao abrir o app: cada abertura pede biometria ou senha, para
  que ninguem veja os dados so por pegar o telefone desbloqueado.
*/
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import { useSQLiteContext } from "expo-sqlite";

import {
  autenticarUsuario,
  buscarUsuarioPorId,
  criarUsuario,
  definirBiometriaUsuario,
  excluirConta as excluirContaUsuario,
  redefinirSenha as redefinirSenhaUsuario,
  verificarSenha as verificarSenhaUsuario,
} from "../services/auth";
import { autenticarBiometria, estadoBiometria } from "../services/biometria";
import { apagarChave, lerChave, salvarChave } from "../services/cofre";

const CHAVE_ULTIMO_USUARIO = "md_ultimo_usuario";

const chaveBiometria = (usuarioId) => `md_biometria_${usuarioId}`;

const AuthContext = createContext(null);

function erro(titulo, mensagem) {
  // `titulo` e um codigo estavel (ex.: "biometria") para as telas
  // decidirem a mensagem; `mensagem` e o texto amigavel exibido.
  const falha = new Error(mensagem);
  falha.codigo = titulo;

  return falha;
}

export function AuthProvider({ children }) {
  const db = useSQLiteContext();

  const [usuario, setUsuario] = useState(null);
  const [ultimoUsuario, setUltimoUsuario] = useState(null);
  const [biometria, setBiometria] = useState({ disponivel: false });
  const [carregando, setCarregando] = useState(true);

  // Como a pessoa entrou nesta sessao ("senha" ou "biometria") e a conta
  // cuja biometria ja foi confirmada para redefinir a senha.
  const [metodoEntrada, setMetodoEntrada] = useState(null);
  const [redefinicaoLiberadaPara, setRedefinicaoLiberadaPara] = useState(null);

  // Descobre a biometria do aparelho e a ultima conta usada (para
  // oferecer o atalho "entrar com biometria" na tela de login).
  useEffect(() => {
    let ativo = true;

    const preparar = async () => {
      try {
        const [estado, idSalvo] = await Promise.all([
          estadoBiometria(),
          lerChave(CHAVE_ULTIMO_USUARIO),
        ]);

        if (!ativo) {
          return;
        }

        setBiometria(estado);

        const id = Number(idSalvo);

        if (Number.isInteger(id) && id > 0) {
          const registro = await buscarUsuarioPorId(db, id);

          if (ativo && registro) {
            setUltimoUsuario(registro);
          }
        }
      } catch (falha) {
        console.error("Erro ao preparar a autenticacao:", falha);
      } finally {
        if (ativo) {
          setCarregando(false);
        }
      }
    };

    preparar();

    return () => {
      ativo = false;
    };
  }, [db]);

  const abrirSessao = useCallback(async (registro) => {
    setUsuario(registro);
    setUltimoUsuario(registro);

    try {
      await salvarChave(CHAVE_ULTIMO_USUARIO, String(registro.id));
    } catch (falha) {
      console.error("Erro ao lembrar a ultima conta:", falha);
    }

    return registro;
  }, []);

  const entrar = useCallback(
    async (email, senha) => {
      const registro = await autenticarUsuario(db, email, senha);

      if (!registro) {
        throw erro("credenciais", "E-mail ou senha incorretos.");
      }

      setMetodoEntrada("senha");

      return abrirSessao(registro);
    },
    [db, abrirSessao],
  );

  const cadastrar = useCallback(
    async ({ nome, email, senha }) => {
      const registro = await criarUsuario(db, { nome, email, senha });

      setMetodoEntrada("senha");

      return abrirSessao(registro);
    },
    [db, abrirSessao],
  );

  const sair = useCallback(() => {
    setUsuario(null);
    setMetodoEntrada(null);
    setRedefinicaoLiberadaPara(null);
  }, []);

  const entrarComBiometria = useCallback(
    async (usuarioId) => {
      const alvo = usuarioId || ultimoUsuario?.id;

      if (!alvo) {
        throw erro("biometria", "Nenhuma conta para desbloquear.");
      }

      let marca = null;

      try {
        marca = await lerChave(chaveBiometria(alvo), {
          exigirBiometria: true,
          prompt: "Confirme sua biometria para entrar",
        });
      } catch {
        throw erro("biometria", "Biometria não confirmada.");
      }

      // Chave ausente ou invalidada (por exemplo, nova digital
      // cadastrada no aparelho): volta para a senha.
      if (!marca) {
        throw erro("biometria", "Biometria desativada. Entre com sua senha.");
      }

      const registro = await buscarUsuarioPorId(db, alvo);

      if (!registro || !registro.biometria_ativa) {
        throw erro("biometria", "Biometria não está ativa nesta conta.");
      }

      setMetodoEntrada("biometria");

      return abrirSessao(registro);
    },
    [db, ultimoUsuario, abrirSessao],
  );

  // "Esqueci minha senha": confirma a biometria da conta ANTES de
  // liberar o formulario de nova senha. A leitura da chave protegida e
  // o que pede a digital/rosto ao sistema.
  const confirmarRedefinicaoPorBiometria = useCallback(
    async (usuarioId) => {
      const alvo = usuarioId || ultimoUsuario?.id;

      if (!alvo) {
        throw erro("biometria", "Nenhuma conta para verificar.");
      }

      let marca = null;

      try {
        marca = await lerChave(chaveBiometria(alvo), {
          exigirBiometria: true,
          prompt: "Confirme sua biometria para redefinir a senha",
        });
      } catch {
        throw erro("biometria", "Biometria não confirmada.");
      }

      if (!marca) {
        throw erro(
          "biometria",
          "A biometria deste aparelho mudou desde a ativação. Entre com a senha.",
        );
      }

      const registro = await buscarUsuarioPorId(db, alvo);

      if (!registro || !registro.biometria_ativa) {
        throw erro("biometria", "Biometria não está ativa nesta conta.");
      }

      setRedefinicaoLiberadaPara(alvo);

      return registro;
    },
    [db, ultimoUsuario],
  );

  // Grava a nova senha depois da biometria confirmada e entra na conta.
  const redefinirSenha = useCallback(
    async ({ usuarioId, novaSenha }) => {
      const alvo = usuarioId || redefinicaoLiberadaPara;

      if (!alvo || redefinicaoLiberadaPara !== alvo) {
        throw erro(
          "redefinicao",
          "Confirme a biometria antes de redefinir a senha.",
        );
      }

      const atualizado = await redefinirSenhaUsuario(db, alvo, novaSenha);

      setRedefinicaoLiberadaPara(null);
      setMetodoEntrada("biometria");

      return abrirSessao(atualizado);
    },
    [db, redefinicaoLiberadaPara, abrirSessao],
  );

  // Troca de senha dentro do app. Quem entrou por biometria confirma a
  // digital; quem entrou por senha confirma a senha atual.
  const alterarSenha = useCallback(
    async ({ senhaAtual, novaSenha }) => {
      if (!usuario) {
        throw erro("sessao", "Entre na conta para alterar a senha.");
      }

      if (metodoEntrada === "biometria") {
        const confirmou = await autenticarBiometria(
          "Confirme para alterar a senha",
        );

        if (!confirmou) {
          throw erro("biometria", "Biometria nao confirmada.");
        }
      } else {
        const confere = await verificarSenhaUsuario(
          db,
          usuario.id,
          senhaAtual || "",
        );

        if (!confere) {
          throw erro("senha_incorreta", "A senha atual não confere.");
        }
      }

      const atualizado = await redefinirSenhaUsuario(db, usuario.id, novaSenha);

      setUsuario(atualizado);
      setUltimoUsuario(atualizado);

      return atualizado;
    },
    [usuario, metodoEntrada, db],
  );

  // Exclui a conta conectada de vez: transacoes, registro do usuario e as
  // chaves locais (atalho biometrico e ultimo usuario). A confirmacao de
  // identidade segue o mesmo padrao da troca de senha.
  const excluirConta = useCallback(
    async ({ senha }) => {
      if (!usuario) {
        throw erro("sessao", "Entre na conta para excluí-la.");
      }

      if (metodoEntrada === "biometria") {
        const confirmou = await autenticarBiometria(
          "Confirme para excluir sua conta",
        );

        if (!confirmou) {
          throw erro("biometria", "Biometria não confirmada.");
        }
      } else {
        const confere = await verificarSenhaUsuario(
          db,
          usuario.id,
          senha || "",
        );

        if (!confere) {
          throw erro("senha_incorreta", "A senha não confere.");
        }
      }

      await excluirContaUsuario(db, usuario.id);

      // Melhor esforco: se o cofre falhar, os dados do banco ja foram
      // apagados e a sessao termina do mesmo jeito.
      try {
        await apagarChave(chaveBiometria(usuario.id));
      } catch (falha) {
        console.error("Erro ao apagar a marca biometrica da conta:", falha);
      }

      try {
        await apagarChave(CHAVE_ULTIMO_USUARIO);
      } catch (falha) {
        console.error("Erro ao apagar o ultimo usuario:", falha);
      }

      setUltimoUsuario((atual) => (atual?.id === usuario.id ? null : atual));
      sair();
    },
    [usuario, metodoEntrada, db, sair],
  );

  // Liga/desliga o atalho biometrico da conta conectada.
  const definirBiometria = useCallback(
    async (ativa) => {
      if (!usuario) {
        return;
      }

      if (ativa) {
        if (!biometria.disponivel) {
          throw erro("biometria", "Este aparelho não tem biometria configurada.");
        }

        try {
          await salvarChave(chaveBiometria(usuario.id), "ativo", {
            exigirBiometria: true,
            prompt: "Autorize o uso da biometria",
          });
        } catch {
          throw erro(
            "biometria",
            "Não foi possível proteger o acesso com biometria neste aparelho.",
          );
        }
      } else {
        try {
          await apagarChave(chaveBiometria(usuario.id));
        } catch (falha) {
          console.error("Erro ao apagar a marca biometrica:", falha);
        }
      }

      await definirBiometriaUsuario(db, usuario.id, ativa);

      const atualizado = await buscarUsuarioPorId(db, usuario.id);

      setUsuario(atualizado);
      setUltimoUsuario(atualizado);
    },
    [usuario, biometria.disponivel, db],
  );

  const valor = useMemo(
    () => ({
      usuario,
      usuarioId: usuario?.id ?? null,
      ultimoUsuario,
      biometria,
      carregando,
      metodoEntrada,
      entrar,
      cadastrar,
      sair,
      entrarComBiometria,
      definirBiometria,
      confirmarRedefinicaoPorBiometria,
      redefinirSenha,
      alterarSenha,
      excluirConta,
    }),
    [
      usuario,
      ultimoUsuario,
      biometria,
      carregando,
      metodoEntrada,
      entrar,
      cadastrar,
      sair,
      entrarComBiometria,
      definirBiometria,
      confirmarRedefinicaoPorBiometria,
      redefinirSenha,
      alterarSenha,
      excluirConta,
    ],
  );

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const contexto = useContext(AuthContext);

  if (!contexto) {
    throw new Error("useAuth precisa estar dentro de AuthProvider");
  }

  return contexto;
}
