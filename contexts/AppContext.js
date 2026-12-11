import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import AsyncStorage from "@react-native-async-storage/async-storage";
import { useColorScheme } from "react-native";

import { colors, LISTA_TEMAS, NOMES_TEMAS } from "../colors";
import { useAuth } from "./AuthContext";
import { inicioDoMes, ehMesAtual, somarMeses } from "../services/formato";
import { espaco, raio, tipo } from "../theme/tokens";

// CHAVES PERSISTIDAS NO DISPOSITIVO (uma por conta)
const CHAVE_TEMA = "tema";
const CHAVE_ESCONDER = "esconderValores";
const CHAVE_ORCAMENTO = "orcamento";

// Ultima escolha de tema feita no aparelho. Serve para a tela de login,
// que existe antes de qualquer conta estar conectada.
const CHAVE_TEMA_LOGIN = "tema:login";

function chaveDaConta(chave, usuarioId) {
  return usuarioId ? `${chave}:u${usuarioId}` : chave;
}

// TEMAS DISPONIVEIS NO APP
export const TEMAS = LISTA_TEMAS;

export { NOMES_TEMAS };

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const esquemaSistema = useColorScheme();
  const { usuario } = useAuth();
  const usuarioId = usuario?.id ?? null;

  // TEMA ESCOLHIDO ("sistema" segue o aparelho)
  const [temaAtual, setTemaAtual] = useState("sistema");

  // PRIVACIDADE: ESCONDER VALORES
  const [esconderValores, setEsconderValores] = useState(false);

  // MES VISUALIZADO (sempre o dia 1, ao meio-dia)
  const [mes, setMes] = useState(() => inicioDoMes(new Date()));

  // ORCAMENTO MENSAL DE DESPESAS (opcional)
  const [orcamento, setOrcamento] = useState(0);

  // CARREGA AS PREFERENCIAS DA CONTA CONECTADA
  const contaAnterior = useRef(null);

  useEffect(() => {
    let ativo = true;

    // Ao sair da conta, mantem o tema que ja estava na tela de login.
    const saiuDaConta = contaAnterior.current !== null && usuarioId === null;
    contaAnterior.current = usuarioId;

    setEsconderValores(false);
    setOrcamento(0);
    setMes(inicioDoMes(new Date()));

    if (!usuarioId) {
      // Sem conta conectada, a tela de login usa a ultima escolha do aparelho.
      if (!saiuDaConta) {
        AsyncStorage.getItem(CHAVE_TEMA_LOGIN)
          .then((temaSalvo) => {
            if (ativo && temaSalvo && TEMAS.includes(temaSalvo)) {
              setTemaAtual(temaSalvo);
            }
          })
          .catch((erro) =>
            console.error("Erro ao carregar o tema da tela de login:", erro),
          );
      }

      return () => {
        ativo = false;
      };
    }

    // Ao trocar de conta, nunca herda as preferencias da anterior.
    setTemaAtual("sistema");

    const carregarPreferencias = async () => {
      try {
        const valores = await AsyncStorage.multiGet([
          chaveDaConta(CHAVE_TEMA, usuarioId),
          chaveDaConta(CHAVE_ESCONDER, usuarioId),
          chaveDaConta(CHAVE_ORCAMENTO, usuarioId),
        ]);

        if (!ativo) {
          return;
        }

        const mapa = Object.fromEntries(valores);
        const temaSalvo = mapa[chaveDaConta(CHAVE_TEMA, usuarioId)];

        if (temaSalvo && TEMAS.includes(temaSalvo)) {
          setTemaAtual(temaSalvo);
        }

        if (mapa[chaveDaConta(CHAVE_ESCONDER, usuarioId)] === "true") {
          setEsconderValores(true);
        }

        const orcamentoSalvo = Number(
          mapa[chaveDaConta(CHAVE_ORCAMENTO, usuarioId)],
        );

        if (Number.isFinite(orcamentoSalvo) && orcamentoSalvo > 0) {
          setOrcamento(orcamentoSalvo);
        }
      } catch (erro) {
        console.error("Erro ao carregar preferencias:", erro);
      }
    };

    carregarPreferencias();

    return () => {
      ativo = false;
    };
  }, [usuarioId]);

  // TEMA RESOLVIDO: "sistema" usa a preferencia do aparelho
  const temaResolvido =
    temaAtual === "sistema"
      ? esquemaSistema === "dark"
        ? "dark"
        : "light"
      : temaAtual;

  const tema = useMemo(
    () => ({
      ...colors[temaResolvido],
      nome: temaResolvido,
      tipo,
      espaco,
      raio,
    }),
    [temaResolvido],
  );

  const definirTema = useCallback(
    (novoTema) => {
      if (!TEMAS.includes(novoTema)) {
        return;
      }

      setTemaAtual(novoTema);
      AsyncStorage.setItem(CHAVE_TEMA_LOGIN, novoTema).catch((erro) =>
        console.error("Erro ao salvar o tema da tela de login:", erro),
      );
      AsyncStorage.setItem(chaveDaConta(CHAVE_TEMA, usuarioId), novoTema).catch(
        (erro) => console.error("Erro ao salvar o tema:", erro),
      );
    },
    [usuarioId],
  );

  // MANTIDO: alterna para a proxima opcao (usado em versoes anteriores)
  const trocarTema = useCallback(() => {
    const indice = TEMAS.indexOf(temaAtual);
    const proximo = TEMAS[(indice + 1) % TEMAS.length];

    definirTema(proximo);
  }, [temaAtual, definirTema]);

  const alternarValores = useCallback(() => {
    setEsconderValores((atual) => {
      const proximo = !atual;

      AsyncStorage.setItem(
        chaveDaConta(CHAVE_ESCONDER, usuarioId),
        String(proximo),
      ).catch((erro) =>
        console.error("Erro ao salvar a preferencia de valores:", erro),
      );

      return proximo;
    });
  }, [usuarioId]);

  const definirOrcamento = useCallback(
    (valor) => {
      const numero = Number(valor) || 0;

      setOrcamento(numero);
      AsyncStorage.setItem(
        chaveDaConta(CHAVE_ORCAMENTO, usuarioId),
        String(numero),
      ).catch((erro) => console.error("Erro ao salvar o orcamento:", erro));
    },
    [usuarioId],
  );

  const mudarMes = useCallback((quantidade) => {
    setMes((atual) => somarMeses(atual, quantidade));
  }, []);

  const definirMes = useCallback((data) => {
    setMes(inicioDoMes(data));
  }, []);

  const irParaMesAtual = useCallback(() => {
    setMes(inicioDoMes(new Date()));
  }, []);

  const mesAtual = ehMesAtual(mes);

  const valor = useMemo(
    () => ({
      temaAtual,
      temaResolvido,
      tema,
      definirTema,
      trocarTema,
      proximoTema: TEMAS[(TEMAS.indexOf(temaAtual) + 1) % TEMAS.length],
      esconderValores,
      alternarValores,
      mes,
      mesAtual,
      definirMes,
      mudarMes,
      irParaMesAtual,
      orcamento,
      definirOrcamento,
      usuario,
      usuarioId,
      nomeUsuario: usuario?.nome || "",
    }),
    [
      temaAtual,
      temaResolvido,
      tema,
      definirTema,
      trocarTema,
      esconderValores,
      alternarValores,
      mes,
      mesAtual,
      definirMes,
      mudarMes,
      irParaMesAtual,
      orcamento,
      definirOrcamento,
      usuario,
      usuarioId,
    ],
  );

  return <AppContext.Provider value={valor}>{children}</AppContext.Provider>;
}

export function useAppContext() {
  const contexto = useContext(AppContext);

  if (!contexto) {
    throw new Error("useAppContext precisa estar dentro de AppProvider");
  }

  return contexto;
}
