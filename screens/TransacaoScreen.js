import { useCallback, useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { useSQLiteContext } from "expo-sqlite";

import Botao from "../components/Botao";
import Cabecalho from "../components/Cabecalho";
import Cartao from "../components/Cartao";
import Dinheiro from "../components/Dinheiro";
import EstadoVazio from "../components/EstadoVazio";
import IconeCategoria from "../components/IconeCategoria";
import Texto from "../components/Texto";
import { infoCategoria } from "../constants/categorias";
import { useAppContext } from "../contexts/AppContext";
import {
  atualizarTransacao,
  excluirTransacao,
  obterTransacao,
} from "../services/database";
import { formatarDataLonga } from "../services/formato";
import { avisar, confirmar } from "../utils/confirmar";
import { espaco, raio } from "../theme/tokens";

function LinhaInfo({ rotulo, valor, aoPressionar, cor }) {
  const conteudo = (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: espaco.md,
        paddingVertical: espaco.md,
      }}
    >
      <Texto variante="legenda" cor="subtitle">
        {rotulo}
      </Texto>

      <Texto
        variante="corpoForte"
        cor={cor}
        numberOfLines={2}
        style={{ flexShrink: 1, textAlign: "right" }}
      >
        {valor}
      </Texto>
    </View>
  );

  if (!aoPressionar) {
    return conteudo;
  }

  return (
    <Pressable
      accessibilityRole="button"
      onPress={aoPressionar}
      style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}
    >
      {conteudo}
    </Pressable>
  );
}

export default function TransacaoScreen() {
  const { id } = useLocalSearchParams();
  const db = useSQLiteContext();
  const router = useRouter();
  const { tema, usuarioId } = useAppContext();

  const [transacao, setTransacao] = useState(null);
  const [erro, setErro] = useState(false);

  const carregar = useCallback(async () => {
    try {
      const registro = await obterTransacao(db, usuarioId, Number(id));

      if (!registro) {
        setErro(true);
        return;
      }

      setTransacao(registro);
      setErro(false);
    } catch (falha) {
      console.error("Erro ao carregar transação:", falha);
      setErro(true);
    }
  }, [db, id, usuarioId]);

  useFocusEffect(
    useCallback(() => {
      carregar();
    }, [carregar]),
  );

  const alternarIgnorado = async () => {
    if (!transacao) {
      return;
    }

    try {
      await atualizarTransacao(db, usuarioId, transacao.id, {
        ...transacao,
        ignorado: transacao.ignorado ? 0 : 1,
      });

      await carregar();
    } catch (falha) {
      console.error("Erro ao atualizar transação:", falha);
      avisar({
        titulo: "Erro",
        mensagem: "Não foi possível atualizar a transação.",
      });
    }
  };

  const excluir = () => {
    confirmar({
      titulo: "Excluir transação",
      mensagem: `Deseja excluir "${transacao.descricao}"?`,
      textoConfirmar: "Excluir",
      destrutivo: true,
      aoConfirmar: async () => {
        try {
          await excluirTransacao(db, usuarioId, transacao.id);

          if (router.canGoBack()) {
            router.back();
          } else {
            router.replace("/");
          }
        } catch (falha) {
          console.error("Erro ao excluir transação:", falha);
          avisar({
            titulo: "Erro",
            mensagem: "Não foi possível excluir a transação.",
          });
        }
      },
    });
  };

  if (erro) {
    return (
      <View style={{ flex: 1, backgroundColor: tema.background }}>
        <Cabecalho voltar titulo="Transação" />
        <EstadoVazio
          icone="alert-circle-outline"
          titulo="Transação não encontrada"
          descricao="Ela pode ter sido excluída."
          acaoTitulo="Voltar ao início"
          acaoIcone="home"
          aoAcao={() => router.replace("/")}
        />
      </View>
    );
  }

  if (!transacao) {
    return (
      <View style={{ flex: 1, backgroundColor: tema.background }}>
        <Cabecalho voltar titulo="Transação" />
        <View style={{ padding: espaco.xl }}>
          <Texto variante="legenda" cor="subtitle">
            Carregando transação...
          </Texto>
        </View>
      </View>
    );
  }

  const receita = transacao.tipo === "receita";
  const info = infoCategoria(transacao.categoria, transacao.tipo, tema);
  const valorAssinado = receita ? transacao.valor : -transacao.valor;

  return (
    <View style={{ flex: 1, backgroundColor: tema.background }}>
      <Cabecalho
        voltar
        titulo="Detalhe"
        subtitulo={receita ? "RECEITA" : "DESPESA"}
      />

      <ScrollView
        contentContainerStyle={{
          padding: espaco.xl,
          paddingBottom: espaco.xxxl,
          gap: espaco.lg,
        }}
      >
        <Cartao>
          <View style={{ alignItems: "center", paddingVertical: espaco.md }}>
            <IconeCategoria categoria={info} tamanho={56} />

            <Texto
              variante="titulo"
              style={{ marginTop: espaco.md, textAlign: "center" }}
              numberOfLines={2}
            >
              {transacao.descricao}
            </Texto>

            <Dinheiro
              valor={valorAssinado}
              variante="display"
              sinal
              cor={receita ? "receita" : "despesa"}
              style={{ marginTop: espaco.sm }}
            />

            {!!transacao.ignorado && (
              <View
                style={{
                  marginTop: espaco.sm,
                  paddingVertical: 4,
                  paddingHorizontal: espaco.md,
                  borderRadius: raio.pill,
                  backgroundColor: tema.warningSuave,
                }}
              >
                <Texto variante="micro" cor="warning">
                  IGNORADA NOS TOTAIS
                </Texto>
              </View>
            )}
          </View>

          <View style={{ height: 1, backgroundColor: tema.border, marginVertical: espaco.sm }} />

          <LinhaInfo rotulo="Categoria" valor={transacao.categoria} />

          <View style={{ height: 1, backgroundColor: tema.border }} />

          <LinhaInfo rotulo="Data" valor={formatarDataLonga(transacao.data)} />

          <View style={{ height: 1, backgroundColor: tema.border }} />

          <LinhaInfo rotulo="Tipo" valor={receita ? "Receita" : "Despesa"} />

          {!!transacao.anotacao && (
            <>
              <View style={{ height: 1, backgroundColor: tema.border }} />
              <View style={{ paddingVertical: espaco.md }}>
                <Texto variante="legenda" cor="subtitle">
                  Anotação
                </Texto>
                <Texto variante="corpo" style={{ marginTop: espaco.xs }}>
                  {transacao.anotacao}
                </Texto>
              </View>
            </>
          )}
        </Cartao>

        <Botao
          titulo="Editar transação"
          icone="pencil"
          aoPressionar={() => router.push(`/nova-transacao?id=${transacao.id}`)}
        />

        <Botao
          titulo="Ver histórico da categoria"
          icone="chart-timeline-variant"
          variante="neutro"
          aoPressionar={() =>
            router.push(
              `/categoria/${encodeURIComponent(transacao.categoria)}?tipo=${transacao.tipo}`,
            )
          }
        />

        <Botao
          titulo={transacao.ignorado ? "Voltar a contar nos totais" : "Ignorar nos totais"}
          icone={transacao.ignorado ? "eye-outline" : "eye-off-outline"}
          variante="suave"
          aoPressionar={alternarIgnorado}
        />

        <Botao
          titulo="Excluir transação"
          icone="trash-can-outline"
          variante="perigo"
          aoPressionar={excluir}
        />
      </ScrollView>
    </View>
  );
}
