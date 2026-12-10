import { useCallback, useState } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  Share,
  Switch,
  View,
} from "react-native";
import Constants from "expo-constants";
import { useFocusEffect } from "expo-router";
import { useSQLiteContext } from "expo-sqlite";

import Botao from "../components/Botao";
import Cabecalho from "../components/Cabecalho";
import CampoDinheiro from "../components/CampoDinheiro";
import Cartao from "../components/Cartao";
import TelaComAbas, { ESPACO_ABAS } from "../components/TelaComAbas";
import Texto from "../components/Texto";
import { colors, LISTA_TEMAS, NOMES_TEMAS } from "../colors";
import { useAppContext } from "../contexts/AppContext";
import {
  limparTransacoes,
  listarTransacoes,
} from "../services/database";
import { confirmar } from "../utils/confirmar";
import { espaco, raio } from "../theme/tokens";

function amostraTema(chave, temaResolvido) {
  if (chave === "sistema") {
    return colors[temaResolvido];
  }

  return colors[chave];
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
  } = useAppContext();

  const [orcamentoLocal, setOrcamentoLocal] = useState(orcamento);
  const [mensagem, setMensagem] = useState("");
  const [exportando, setExportando] = useState(false);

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

  const exportar = async () => {
    setExportando(true);
    setMensagem("");

    try {
      const lista = await listarTransacoes(db, { incluirIgnorados: true });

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

  const apagarTudo = () => {
    confirmar({
      titulo: "Apagar todos os dados",
      mensagem:
        "Todas as transações serão removidas deste aparelho. Essa ação não pode ser desfeita. Exporte um backup antes, se precisar.",
      textoConfirmar: "Apagar tudo",
      destrutivo: true,
      aoConfirmar: async () => {
        try {
          await limparTransacoes(db);
          setMensagem("Todos os lançamentos foram apagados.");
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
            Seus lançamentos ficam apenas neste aparelho. Exporte um backup antes de trocar de
            celular ou desinstalar o app.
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
            titulo="Apagar todos os dados"
            icone="trash-can-outline"
            variante="texto"
            aoPressionar={apagarTudo}
          />
        </Cartao>

        <Cartao semBorda>
          <Texto variante="secao">Sobre</Texto>
          <Texto variante="legenda" cor="subtitle" style={{ marginTop: espaco.xs }}>
            Meu Dinheiro {Constants.expoConfig?.version || "1.0.0"} · controle financeiro
            pessoal, offline e sem cadastro.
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
        </Cartao>
      </ScrollView>
    </TelaComAbas>
  );
}
