import { useCallback, useState } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  Share,
  Switch,
  View,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import Constants from "expo-constants";
import { router, useFocusEffect } from "expo-router";
import { useSQLiteContext } from "expo-sqlite";

import Botao from "../components/Botao";
import Cabecalho from "../components/Cabecalho";
import CampoDinheiro from "../components/CampoDinheiro";
import CampoTexto from "../components/CampoTexto";
import Cartao from "../components/Cartao";
import Sheet from "../components/Sheet";
import TelaComAbas, { ESPACO_ABAS } from "../components/TelaComAbas";
import Texto from "../components/Texto";
import { colors, LISTA_TEMAS, NOMES_TEMAS } from "../colors";
import { useAppContext } from "../contexts/AppContext";
import { useAuth } from "../contexts/AuthContext";
import {
  limparTransacoes,
  listarTransacoes,
  salvarTransacao,
} from "../services/database";
import { SENHA_MINIMA } from "../services/auth";
import { escolherBackup } from "../services/backup";
import { chaveTransacao, ERRO_BACKUP_INVALIDO } from "../services/backupFormato";
import { confirmar } from "../utils/confirmar";
import { espaco, raio } from "../theme/tokens";

function amostraTema(chave, temaResolvido) {
  if (chave === "sistema") {
    return colors[temaResolvido];
  }

  return colors[chave];
}

function iniciais(nome = "") {
  return nome
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((parte) => parte.charAt(0).toUpperCase())
    .join("");
}

export default function AjustesScreen() {
  const db = useSQLiteContext();
  const {
    tema,
    temaAtual,
    temaResolvido,
    definirTema,
    esconderValores,
    alternarValores,
    orcamento,
    definirOrcamento,
    usuarioId,
  } = useAppContext();

  const {
    usuario,
    biometria,
    sair,
    definirBiometria,
    alterarSenha,
    excluirConta,
    metodoEntrada,
  } = useAuth();

  const [orcamentoLocal, setOrcamentoLocal] = useState(orcamento);
  const [mensagem, setMensagem] = useState("");
  const [mensagemBiometria, setMensagemBiometria] = useState("");
  const [processandoBiometria, setProcessandoBiometria] = useState(false);
  const [exportando, setExportando] = useState(false);
  const [importando, setImportando] = useState(false);

  // PAINEL "ALTERAR SENHA"
  const [painelSenhaAberto, setPainelSenhaAberto] = useState(false);
  const [senhaAtual, setSenhaAtual] = useState("");
  const [novaSenha, setNovaSenha] = useState("");
  const [confirmacaoSenha, setConfirmacaoSenha] = useState("");
  const [mostrarSenhas, setMostrarSenhas] = useState(false);
  const [erroSenha, setErroSenha] = useState("");
  const [salvandoSenha, setSalvandoSenha] = useState(false);

  // PAINEL "EXCLUIR CONTA"
  const [painelExcluirAberto, setPainelExcluirAberto] = useState(false);
  const [senhaExcluir, setSenhaExcluir] = useState("");
  const [erroExcluir, setErroExcluir] = useState("");
  const [excluindoConta, setExcluindoConta] = useState(false);

  useFocusEffect(
    useCallback(() => {
      setOrcamentoLocal(orcamento);
    }, [orcamento]),
  );

  const salvarOrcamento = () => {
    definirOrcamento(orcamentoLocal);
    setMensagem(
      orcamentoLocal > 0
        ? "Orçamento atualizado."
        : "Orçamento removido.",
    );
  };

  const alternarBiometria = async (ativa) => {
    setMensagemBiometria("");
    setProcessandoBiometria(true);

    try {
      await definirBiometria(ativa);
      setMensagemBiometria(
        ativa
          ? "Biometria ativada para esta conta."
          : "Biometria desativada. Use a senha para entrar.",
      );
    } catch (falha) {
      setMensagemBiometria(
        falha?.message || "Não foi possível alterar a biometria.",
      );
    } finally {
      setProcessandoBiometria(false);
    }
  };

  const abrirPainelSenha = () => {
    setSenhaAtual("");
    setNovaSenha("");
    setConfirmacaoSenha("");
    setErroSenha("");
    setMostrarSenhas(false);
    setPainelSenhaAberto(true);
  };

  const salvarNovaSenha = async () => {
    if (salvandoSenha) {
      return;
    }

    setErroSenha("");

    if (metodoEntrada !== "biometria" && !senhaAtual) {
      setErroSenha("Informe a senha atual.");
      return;
    }

    if (novaSenha.length < SENHA_MINIMA) {
      setErroSenha(
        `A nova senha precisa ter pelo menos ${SENHA_MINIMA} caracteres.`,
      );
      return;
    }

    if (novaSenha !== confirmacaoSenha) {
      setErroSenha("As senhas novas não são iguais.");
      return;
    }

    setSalvandoSenha(true);

    try {
      await alterarSenha({ senhaAtual, novaSenha });
      setPainelSenhaAberto(false);
      setMensagem("Senha alterada.");
    } catch (falha) {
      setErroSenha(
        falha?.message || "Não foi possível alterar a senha.",
      );
    } finally {
      setSalvandoSenha(false);
    }
  };

  const abrirPainelExcluir = () => {
    setSenhaExcluir("");
    setErroExcluir("");
    setPainelExcluirAberto(true);
  };

  // Roda depois do Alert/confirm de destruicao. A confirmacao de identidade
  // (senha ou biometria) acontece dentro do AuthContext, junto da exclusao.
  const executarExclusao = async () => {
    if (excluindoConta) {
      return;
    }

    setErroExcluir("");

    if (metodoEntrada !== "biometria" && !senhaExcluir) {
      setErroExcluir("Informe sua senha para confirmar.");
      return;
    }

    setExcluindoConta(true);

    try {
      await excluirConta({ senha: senhaExcluir });
      setPainelExcluirAberto(false);
      // A sessao termina aqui: o app volta para a tela de login.
    } catch (falha) {
      setErroExcluir(falha?.message || "Não foi possível excluir a conta.");
    } finally {
      setExcluindoConta(false);
    }
  };

  const exportar = async () => {
    setExportando(true);
    setMensagem("");

    try {
      const lista = await listarTransacoes(db, usuarioId, {
        incluirIgnorados: true,
      });

      const conteudo = JSON.stringify(
        {
          app: "Meu Dinheiro",
          exportadoEm: new Date().toISOString(),
          transacoes: lista,
        },
        null,
        2,
      );

      const nomeArquivo = `meu-dinheiro-${new Date().toISOString().slice(0, 10)}.json`;

      if (Platform.OS === "web") {
        const blob = new Blob([conteudo], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = nomeArquivo;
        link.click();

        URL.revokeObjectURL(url);
        setMensagem(`Backup gerado com ${lista.length} transações.`);
      } else {
        await Share.share({
          title: nomeArquivo,
          message: conteudo,
        });
      }
    } catch (erro) {
      console.error("Erro ao exportar:", erro);
      setMensagem("Não foi possível gerar o backup.");
    } finally {
      setExportando(false);
    }
  };

  const aplicarImportacao = async (novas) => {
    setImportando(true);

    try {
      // Tudo ou nada: se a gravacao falhar, nada e adicionado.
      await db.withTransactionAsync(async () => {
        for (const transacao of novas) {
          await salvarTransacao(db, usuarioId, transacao);
        }
      });

      setMensagem(
        novas.length === 1
          ? "1 transação importada."
          : `${novas.length} transações importadas.`,
      );
    } catch (erro) {
      console.error("Erro ao importar backup:", erro);
      setMensagem("Não foi possível importar. Nenhuma transação foi adicionada.");
    } finally {
      setImportando(false);
    }
  };

  const importar = async () => {
    if (importando) {
      return;
    }

    setMensagem("");

    try {
      const backup = await escolherBackup();

      if (!backup) {
        return;
      }

      if (backup.transacoes.length === 0) {
        setMensagem(
          "O arquivo não tem transações válidas. Escolha um .json exportado pelo Meu Dinheiro.",
        );
        return;
      }

      const existentes = await listarTransacoes(db, usuarioId, {
        incluirIgnorados: true,
      });
      const conhecidas = new Set(existentes.map(chaveTransacao));
      const novas = [];

      for (const transacao of backup.transacoes) {
        const chave = chaveTransacao(transacao);

        if (!conhecidas.has(chave)) {
          conhecidas.add(chave);
          novas.push(transacao);
        }
      }

      const repetidas = backup.transacoes.length - novas.length;
      const resumo = [
        `${backup.transacoes.length} no arquivo`,
        `${novas.length} nova${novas.length === 1 ? "" : "s"}`,
        repetidas > 0
          ? `${repetidas} já existente${repetidas === 1 ? "" : "s"}`
          : null,
        backup.invalidas > 0
          ? `${backup.invalidas} inválida${backup.invalidas === 1 ? "" : "s"}`
          : null,
      ]
        .filter(Boolean)
        .join(" · ");

      if (novas.length === 0) {
        setMensagem(`Nada para importar: ${resumo}.`);
        return;
      }

      confirmar({
        titulo: "Importar transações",
        mensagem: `${resumo}.\n\nAs novas transações serão adicionadas aos seus lançamentos atuais.`,
        textoConfirmar: "Importar",
        aoConfirmar: () => aplicarImportacao(novas),
      });
    } catch (erro) {
      console.error("Erro ao ler o backup:", erro);
      setMensagem(
        erro?.message === ERRO_BACKUP_INVALIDO
          ? "Arquivo inválido. Escolha um .json exportado pelo Meu Dinheiro."
          : "Não foi possível ler o arquivo escolhido.",
      );
    }
  };

  const apagarTudo = () => {
    confirmar({
      titulo: "Apagar todos os dados",
      mensagem:
        "Todas as suas transações serão removidas deste aparelho. As outras contas não são afetadas. Essa ação não pode ser desfeita. Exporte um backup antes, se precisar.",
      textoConfirmar: "Apagar tudo",
      destrutivo: true,
      aoConfirmar: async () => {
        try {
          await limparTransacoes(db, usuarioId);
          setMensagem("Todos os seus lançamentos foram apagados.");
        } catch (erro) {
          console.error("Erro ao apagar:", erro);
          setMensagem("Não foi possível apagar os dados.");
        }
      },
    });
  };

  return (
    <TelaComAbas>
      <Cabecalho titulo="Ajustes" subtitulo="Preferências do app" />

      <ScrollView
        contentContainerStyle={{
          padding: espaco.xl,
          paddingBottom: ESPACO_ABAS + 40,
          gap: espaco.lg,
        }}
      >
        {!!mensagem && (
          <View
            style={{
              backgroundColor: tema.accentSoft,
              borderRadius: raio.sm,
              padding: espaco.md,
            }}
          >
            <Texto variante="legendaForte" cor="accent">
              {mensagem}
            </Texto>
          </View>
        )}

        <Cartao>
          <Texto variante="secao">Conta</Texto>

          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: espaco.md,
              marginTop: espaco.md,
              paddingBottom: espaco.md,
              borderBottomWidth: 1,
              borderBottomColor: tema.border,
            }}
          >
            <View
              style={{
                width: 46,
                height: 46,
                borderRadius: 23,
                backgroundColor: tema.accentSoft,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Texto variante="legendaForte" cor="accent">
                {iniciais(usuario?.nome)}
              </Texto>
            </View>

            <View style={{ flex: 1 }}>
              <Texto variante="corpoForte" numberOfLines={1}>
                {usuario?.nome || "Conta local"}
              </Texto>
              <Texto variante="legenda" cor="subtitle" numberOfLines={1}>
                {usuario?.email}
              </Texto>
            </View>
          </View>

          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              gap: espaco.md,
              paddingTop: espaco.md,
            }}
          >
            <View style={{ flex: 1 }}>
              <Texto variante="corpoForte">Entrar com biometria</Texto>
              <Texto variante="legenda" cor="subtitle">
                {biometria.disponivel
                  ? "Use a impressão digital ou o rosto do aparelho para desbloquear esta conta."
                  : "Este aparelho não tem biometria configurada. Entre com a senha."}
              </Texto>
            </View>

            <Switch
              value={!!usuario?.biometria_ativa}
              onValueChange={alternarBiometria}
              disabled={!biometria.disponivel || processandoBiometria}
              trackColor={{ false: tema.border, true: tema.accent }}
              thumbColor={tema.escuro ? tema.subtitle : tema.surface}
            />
          </View>

          {!!mensagemBiometria && (
            <Texto
              variante="legenda"
              cor="subtitle"
              style={{ marginTop: espaco.sm }}
            >
              {mensagemBiometria}
            </Texto>
          )}

          <Botao
            titulo="Alterar senha"
            icone="key-variant"
            variante="suave"
            aoPressionar={abrirPainelSenha}
            style={{ marginTop: espaco.lg }}
          />

          <Botao
            titulo="Sair da conta"
            icone="logout"
            variante="neutro"
            aoPressionar={sair}
            style={{ marginTop: espaco.sm }}
          />

          <Botao
            titulo="Excluir conta"
            icone="account-remove-outline"
            variante="texto"
            corTexto={tema.danger}
            aoPressionar={abrirPainelExcluir}
            style={{ marginTop: espaco.xs }}
          />
        </Cartao>

        <Cartao>
          <Texto variante="secao" style={{ marginBottom: espaco.xs }}>
            Aparência
          </Texto>

          {LISTA_TEMAS.map((chave) => {
            const amostra = amostraTema(chave, temaResolvido);
            const ativo = temaAtual === chave;

            return (
              <Pressable
                key={chave}
                accessibilityRole="radio"
                accessibilityState={{ selected: ativo }}
                onPress={() => definirTema(chave)}
                style={({ pressed }) => [
                  {
                    flexDirection: "row",
                    alignItems: "center",
                    gap: espaco.md,
                    paddingVertical: espaco.md,
                    borderBottomWidth: chave === LISTA_TEMAS[LISTA_TEMAS.length - 1] ? 0 : 1,
                    borderBottomColor: tema.border,
                    opacity: pressed ? 0.6 : 1,
                  },
                ]}
              >
                <View
                  style={{
                    width: 40,
                    height: 28,
                    borderRadius: 8,
                    backgroundColor: amostra.background,
                    borderWidth: 1,
                    borderColor: amostra.border,
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 3,
                  }}
                >
                  <View
                    style={{
                      width: 6,
                      height: 16,
                      borderRadius: 3,
                      backgroundColor: amostra.accent,
                    }}
                  />
                  <View
                    style={{
                      width: 6,
                      height: 10,
                      borderRadius: 3,
                      backgroundColor: amostra.text,
                    }}
                  />
                </View>

                <View style={{ flex: 1 }}>
                  <Texto variante="corpoForte">{NOMES_TEMAS[chave]}</Texto>
                  {chave === "sistema" && (
                    <Texto variante="micro" cor="subtitle">
                      segue o aparelho
                    </Texto>
                  )}
                  {chave === "terminal" && (
                    <Texto variante="micro" cor="subtitle">
                      experimental
                    </Texto>
                  )}
                </View>

                <View
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: 11,
                    borderWidth: 2,
                    borderColor: ativo ? tema.accent : tema.border,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {ativo && (
                    <View
                      style={{
                        width: 10,
                        height: 10,
                        borderRadius: 5,
                        backgroundColor: tema.accent,
                      }}
                    />
                  )}
                </View>
              </Pressable>
            );
          })}
        </Cartao>

        <Cartao>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              gap: espaco.md,
            }}
          >
            <View style={{ flex: 1 }}>
              <Texto variante="corpoForte">Esconder valores</Texto>
              <Texto variante="legenda" cor="subtitle">
                Substitui os valores por •••• em todas as telas.
              </Texto>
            </View>

            <Switch
              value={esconderValores}
              onValueChange={alternarValores}
              trackColor={{ false: tema.border, true: tema.accent }}
              thumbColor={tema.escuro ? tema.subtitle : tema.surface}
            />
          </View>
        </Cartao>

        <Cartao>
          <Texto variante="secao">Orçamento mensal</Texto>
          <Texto variante="legenda" cor="subtitle" style={{ marginBottom: espaco.md }}>
            Defina um limite de despesas por mês para acompanhar o progresso na tela inicial.
          </Texto>

          <CampoDinheiro
            valor={orcamentoLocal}
            aoAlterar={setOrcamentoLocal}
            style={{ marginBottom: espaco.md }}
          />

          <View style={{ flexDirection: "row", gap: espaco.sm }}>
            <Botao
              titulo="Salvar"
              icone="check"
              tamanho="pequeno"
              style={{ flex: 1 }}
              aoPressionar={salvarOrcamento}
            />
            {orcamento > 0 && (
              <Botao
                titulo="Remover"
                variante="neutro"
                tamanho="pequeno"
                style={{ flex: 1 }}
                aoPressionar={() => {
                  setOrcamentoLocal(0);
                  definirOrcamento(0);
                  setMensagem("Orçamento removido.");
                }}
              />
            )}
          </View>
        </Cartao>

        <Cartao>
          <Texto variante="secao">Dados</Texto>
          <Texto variante="legenda" cor="subtitle" style={{ marginBottom: espaco.md }}>
            Seus lançamentos ficam apenas neste aparelho e nesta conta. Exporte um backup
            antes de trocar de celular ou desinstalar o app. Para restaurar, escolha o
            arquivo exportado em "Importar".
          </Texto>

          <Botao
            titulo="Exportar transações (.json)"
            icone="download"
            variante="neutro"
            aoPressionar={exportar}
            carregando={exportando}
            style={{ marginBottom: espaco.sm }}
          />

          <Botao
            titulo="Importar transações (.json)"
            icone="upload"
            variante="neutro"
            aoPressionar={importar}
            carregando={importando}
            style={{ marginBottom: espaco.sm }}
          />

          <Botao
            titulo="Apagar meus dados"
            icone="trash-can-outline"
            variante="texto"
            aoPressionar={apagarTudo}
          />
        </Cartao>

        <Cartao semBorda>
          <Texto variante="secao">Sobre</Texto>
          <Texto variante="legenda" cor="subtitle" style={{ marginTop: espaco.xs }}>
            Meu Dinheiro {Constants.expoConfig?.version || "1.0.0"} · controle financeiro
            pessoal, offline e protegido por conta.
          </Texto>
          <View
            style={{
              height: 1,
              backgroundColor: tema.border,
              marginVertical: espaco.md,
            }}
          />
          <Texto variante="micro" cor="subtitle">
            Design inspirado em padrões de apps financeiros modernos. Nenhum dado é enviado para
            servidores.
          </Texto>
          <Botao
            titulo="Política de privacidade"
            icone="shield-lock-outline"
            variante="neutro"
            aoPressionar={() => router.push("/privacidade")}
            style={{ marginTop: espaco.md }}
          />
        </Cartao>
      </ScrollView>

      <Sheet
        visivel={painelSenhaAberto}
        aoFechar={() => setPainelSenhaAberto(false)}
        titulo="Alterar senha"
      >
        <Texto variante="legenda" cor="subtitle" style={{ marginBottom: espaco.md }}>
          {metodoEntrada === "biometria"
            ? "Você entrou pela biometria. Ao salvar, confirmaremos sua digital para autorizar a troca."
            : "Informe a senha atual para autorizar a troca."}
        </Texto>

        {metodoEntrada !== "biometria" && (
          <CampoTexto
            titulo="Senha atual"
            valor={senhaAtual}
            aoAlterar={setSenhaAtual}
            placeholder="Sua senha de hoje"
            icone="lock-outline"
            secureTextEntry={!mostrarSenhas}
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="current-password"
            textContentType="password"
            returnKeyType="next"
          />
        )}

        <CampoTexto
          titulo="Nova senha"
          valor={novaSenha}
          aoAlterar={setNovaSenha}
          placeholder={`Pelo menos ${SENHA_MINIMA} caracteres`}
          icone="lock-plus-outline"
          secureTextEntry={!mostrarSenhas}
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="new-password"
          textContentType="newPassword"
          returnKeyType="next"
        />

        <CampoTexto
          titulo="Confirmar nova senha"
          valor={confirmacaoSenha}
          aoAlterar={setConfirmacaoSenha}
          placeholder="Repita a nova senha"
          icone="lock-check-outline"
          secureTextEntry={!mostrarSenhas}
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="new-password"
          textContentType="newPassword"
          returnKeyType="done"
          onSubmitEditing={salvarNovaSenha}
          style={{ marginBottom: espaco.lg }}
          direita={
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={mostrarSenhas ? "Ocultar senhas" : "Mostrar senhas"}
              onPress={() => setMostrarSenhas((atual) => !atual)}
              hitSlop={10}
            >
              <MaterialCommunityIcons
                name={mostrarSenhas ? "eye-off-outline" : "eye-outline"}
                size={20}
                color={tema.textMuted}
              />
            </Pressable>
          }
        />

        {!!erroSenha && (
          <View
            accessibilityRole="alert"
            style={{
              backgroundColor: tema.despesaSuave,
              borderRadius: 10,
              padding: espaco.md,
              marginBottom: espaco.md,
            }}
          >
            <Texto variante="legendaForte" cor="despesa">
              {erroSenha}
            </Texto>
          </View>
        )}

        <Botao
          titulo="Salvar nova senha"
          icone="check"
          aoPressionar={salvarNovaSenha}
          carregando={salvandoSenha}
        />
      </Sheet>

      <Sheet
        visivel={painelExcluirAberto}
        aoFechar={() => setPainelExcluirAberto(false)}
        titulo="Excluir conta"
      >
        <View
          accessibilityRole="alert"
          style={{
            backgroundColor: tema.despesaSuave,
            borderRadius: 10,
            padding: espaco.md,
            marginBottom: espaco.md,
          }}
        >
          <Texto variante="legendaForte" cor="despesa">
            Sua conta e todos os lançamentos deste aparelho serão apagados de
            vez. Essa ação não pode ser desfeita.
          </Texto>
        </View>

        <Texto variante="legenda" cor="subtitle" style={{ marginBottom: espaco.md }}>
          Se quiser guardar um histórico antes, exporte um backup em
          {" "}
          <Texto variante="legendaForte" cor="subtitle">
            Dados → Exportar transações
          </Texto>
          . A exclusão remove a conta, os lançamentos e o atalho biométrico
          deste aparelho.
        </Texto>

        {metodoEntrada !== "biometria" ? (
          <CampoTexto
            titulo="Senha atual"
            valor={senhaExcluir}
            aoAlterar={setSenhaExcluir}
            placeholder="Sua senha de hoje"
            icone="lock-outline"
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="current-password"
            textContentType="password"
            returnKeyType="done"
            onSubmitEditing={executarExclusao}
            style={{ marginBottom: espaco.md }}
          />
        ) : (
          <Texto variante="legenda" cor="subtitle" style={{ marginBottom: espaco.md }}>
            Você entrou pela biometria. Ao confirmar, pediremos sua digital
            para autorizar a exclusão.
          </Texto>
        )}

        {!!erroExcluir && (
          <View
            accessibilityRole="alert"
            style={{
              backgroundColor: tema.despesaSuave,
              borderRadius: 10,
              padding: espaco.md,
              marginBottom: espaco.md,
            }}
          >
            <Texto variante="legendaForte" cor="despesa">
              {erroExcluir}
            </Texto>
          </View>
        )}

        <Botao
          titulo="Excluir minha conta"
          icone="trash-can-outline"
          variante="perigo"
          aoPressionar={() =>
            confirmar({
              titulo: "Excluir conta",
              mensagem:
                "Sua conta e todos os lançamentos deste aparelho serão apagados. Essa ação não pode ser desfeita.",
              textoConfirmar: "Excluir conta",
              destrutivo: true,
              aoConfirmar: executarExclusao,
            })
          }
          carregando={excluindoConta}
        />

        <Botao
          titulo="Manter minha conta"
          variante="neutro"
          aoPressionar={() => setPainelExcluirAberto(false)}
          style={{ marginTop: espaco.sm }}
        />
      </Sheet>
    </TelaComAbas>
  );
}
