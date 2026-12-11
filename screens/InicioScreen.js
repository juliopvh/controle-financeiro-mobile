import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  LayoutAnimation,
  RefreshControl,
  ScrollView,
  View,
} from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { useSQLiteContext } from "expo-sqlite";

import Botao from "../components/Botao";
import BarraProgresso from "../components/BarraProgresso";
import Cabecalho from "../components/Cabecalho";
import Cartao from "../components/Cartao";
import Dinheiro from "../components/Dinheiro";
import EstadoVazio from "../components/EstadoVazio";
import FAB from "../components/FAB";
import GraficoRosca from "../components/GraficoRosca";
import SeletorMes from "../components/SeletorMes";
import TelaComAbas, { ESPACO_ABAS } from "../components/TelaComAbas";
import Texto from "../components/Texto";
import TransacaoItem from "../components/TransacaoItem";
import { infoCategoria } from "../constants/categorias";
import { useAppContext } from "../contexts/AppContext";
import {
  obterResumo,
  resumoPorCategoria,
  ultimasTransacoes,
} from "../services/database";
import { formatarMesAno, intervaloDoMes } from "../services/formato";
import { espaco } from "../theme/tokens";

function VerMais({ aoPressionar, rotulo = "Ver mais" }) {
  return (
    <Botao
      titulo={rotulo}
      variante="texto"
      tamanho="pequeno"
      icone="chevron-right"
      aoPressionar={aoPressionar}
      style={{ paddingHorizontal: espaco.xs, minHeight: 30 }}
    />
  );
}

function LinhaResumo({ rotulo, valor, cor, progresso, fundo }) {
  return (
    <View style={{ gap: espaco.xs + 2 }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
        <Texto variante="legenda" cor="subtitle">
          {rotulo}
        </Texto>
        <Dinheiro valor={valor} variante="legendaForte" />
      </View>

      <BarraProgresso progresso={progresso} cor={cor} fundo={fundo} altura={7} />
    </View>
  );
}

export default function InicioScreen() {
  const db = useSQLiteContext();
  const router = useRouter();
  const {
    tema,
    mes,
    mesAtual,
    definirMes,
    irParaMesAtual,
    esconderValores,
    alternarValores,
    orcamento,
    usuarioId,
  } = useAppContext();

  const [resumo, setResumo] = useState({ receitas: 0, despesas: 0, saldo: 0 });
  const [categorias, setCategorias] = useState([]);
  const [ultimas, setUltimas] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [atualizando, setAtualizando] = useState(false);
  const [seletorAberto, setSeletorAberto] = useState(false);

  const carregar = useCallback(async () => {
    const intervalo = intervaloDoMes(mes);

    try {
      const [novoResumo, novasCategorias, novasUltimas] = await Promise.all([
        obterResumo(db, usuarioId, intervalo),
        resumoPorCategoria(db, usuarioId, "despesa", intervalo),
        ultimasTransacoes(db, usuarioId, { limite: 4, ...intervalo }),
      ]);

      setResumo(novoResumo);
      setCategorias(novasCategorias);
      setUltimas(novasUltimas);
    } catch (erro) {
      console.error("Erro ao carregar o resumo:", erro);
    } finally {
      setCarregando(false);
      setAtualizando(false);
    }
  }, [db, mes, usuarioId]);

  useFocusEffect(
    useCallback(() => {
      carregar();
    }, [carregar]),
  );

  const atualizar = useCallback(async () => {
    setAtualizando(true);
    await carregar();
  }, [carregar]);

  const escolherMes = (data) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    definirMes(data);
  };

  const voltarAoMesAtual = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    irParaMesAtual();
  };

  const totalCategorias = categorias.reduce((soma, item) => soma + item.total, 0);

  const fatias = categorias.map((item) => ({
    rotulo: item.categoria,
    valor: item.total,
    cor: infoCategoria(item.categoria, "despesa", tema).cor,
  }));

  const progressoOrcamento = orcamento > 0 ? resumo.despesas / orcamento : 0;
  const restanteOrcamento = orcamento - resumo.despesas;
  const estourou = progressoOrcamento > 1;

  return (
    <TelaComAbas>
      <Cabecalho
        subtitulo="SALDO DO MÊS"
        titulo={formatarMesAno(mes)}
        iconeTitulo="chevron-down"
        aoTituloPressionar={() => setSeletorAberto(true)}
        acoes={[
          {
            icone: esconderValores ? "eye-off-outline" : "eye-outline",
            aoPressionar: alternarValores,
            rotulo: esconderValores ? "Mostrar valores" : "Esconder valores",
          },
          {
            icone: "cog-outline",
            aoPressionar: () => router.replace("/ajustes"),
            rotulo: "Ajustes",
          },
        ]}
      >
        <Dinheiro
          valor={resumo.saldo}
          variante="display"
          cor="accentText"
          style={{ marginTop: espaco.xs }}
        />
        <Texto variante="legenda" style={{ color: tema.accentText, opacity: 0.8 }}>
          {resumo.receitas === 0 && resumo.despesas === 0
            ? "Nenhum lançamento neste mês"
            : resumo.receitas >= resumo.despesas
              ? "Você fechou o mês no positivo"
              : "As despesas passaram das receitas"}
        </Texto>
      </Cabecalho>

      <ScrollView
        contentContainerStyle={{
          padding: espaco.xl,
          paddingTop: espaco.lg,
          paddingBottom: ESPACO_ABAS + 100,
          gap: espaco.lg,
        }}
        refreshControl={
          <RefreshControl
            refreshing={atualizando}
            onRefresh={atualizar}
            tintColor={tema.accent}
            colors={[tema.accent]}
          />
        }
      >
        {!mesAtual && (
          <Botao
            titulo="Voltar para o mês atual"
            icone="calendar-today"
            variante="suave"
            tamanho="pequeno"
            aoPressionar={voltarAoMesAtual}
            style={{ alignSelf: "flex-start", borderRadius: 999 }}
          />
        )}

        {carregando ? (
          <View style={{ paddingVertical: espaco.xxxl, alignItems: "center" }}>
            <ActivityIndicator color={tema.accent} />
          </View>
        ) : (
          <>
            <Cartao>
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: espaco.lg,
                }}
              >
                <Texto variante="secao">Resumo do mês</Texto>
                <VerMais
                  rotulo="Histórico"
                  aoPressionar={() => router.replace("/historico")}
                />
              </View>

              <View style={{ gap: espaco.md }}>
                <LinhaResumo
                  rotulo="Receitas"
                  valor={resumo.receitas}
                  cor={tema.receita}
                  fundo={tema.receitaSuave}
                  progresso={
                    Math.max(resumo.receitas, resumo.despesas) > 0
                      ? resumo.receitas / Math.max(resumo.receitas, resumo.despesas)
                      : 0
                  }
                />
                <LinhaResumo
                  rotulo="Despesas"
                  valor={resumo.despesas}
                  cor={tema.despesa}
                  fundo={tema.despesaSuave}
                  progresso={
                    Math.max(resumo.receitas, resumo.despesas) > 0
                      ? resumo.despesas / Math.max(resumo.receitas, resumo.despesas)
                      : 0
                  }
                />
              </View>
            </Cartao>

            {orcamento > 0 && (
              <Cartao>
                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: espaco.md,
                  }}
                >
                  <Texto variante="secao">Orçamento de despesas</Texto>
                  <Texto variante="legendaForte" cor={estourou ? "despesa" : "subtitle"}>
                    {Math.round(progressoOrcamento * 100)}%
                  </Texto>
                </View>

                <BarraProgresso
                  progresso={progressoOrcamento}
                  cor={estourou ? tema.despesa : tema.accent}
                  altura={10}
                  style={{ marginBottom: espaco.sm }}
                />

                <Texto variante="legenda" cor="subtitle">
                  {estourou
                    ? `Você passou ${Math.abs(restanteOrcamento).toLocaleString("pt-BR", {
                        style: "currency",
                        currency: "BRL",
                      })} do orçamento`
                    : `Restam ${restanteOrcamento.toLocaleString("pt-BR", {
                        style: "currency",
                        currency: "BRL",
                      })} de ${orcamento.toLocaleString("pt-BR", {
                        style: "currency",
                        currency: "BRL",
                      })}`}
                </Texto>
              </Cartao>
            )}

            <Cartao>
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: espaco.md,
                }}
              >
                <Texto variante="secao">Despesas por categoria</Texto>
                <VerMais aoPressionar={() => router.replace("/analises")} />
              </View>

              {categorias.length === 0 ? (
                <Texto variante="legenda" cor="subtitle">
                  Nenhuma despesa registrada neste mês.
                </Texto>
              ) : (
                <View style={{ flexDirection: "row", alignItems: "center", gap: espaco.lg }}>
                  <GraficoRosca dados={fatias} tamanho={132} espessura={16}>
                    <Texto variante="micro" cor="subtitle">
                      TOTAL
                    </Texto>
                    <Dinheiro valor={totalCategorias} variante="legendaForte" />
                  </GraficoRosca>

                  <View style={{ flex: 1, gap: espaco.sm }}>
                    {categorias.slice(0, 4).map((item) => {
                      const info = infoCategoria(item.categoria, "despesa", tema);
                      const percentual =
                        totalCategorias > 0 ? Math.round((item.total / totalCategorias) * 100) : 0;

                      return (
                        <View
                          key={item.categoria}
                          style={{ flexDirection: "row", alignItems: "center", gap: espaco.sm }}
                        >
                          <View
                            style={{
                              width: 8,
                              height: 8,
                              borderRadius: 4,
                              backgroundColor: info.cor,
                            }}
                          />
                          <Texto
                            variante="legenda"
                            numberOfLines={1}
                            style={{ flex: 1 }}
                          >
                            {item.categoria}
                          </Texto>
                          <Texto variante="legendaForte" cor="subtitle">
                            {percentual}%
                          </Texto>
                        </View>
                      );
                    })}

                    {categorias.length > 4 && (
                      <Texto variante="micro" cor="subtitle">
                        + {categorias.length - 4} categorias
                      </Texto>
                    )}
                  </View>
                </View>
              )}
            </Cartao>

            <Cartao>
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: espaco.sm,
                }}
              >
                <Texto variante="secao">Últimas transações</Texto>
                <VerMais
                  rotulo="Ver todas"
                  aoPressionar={() => router.replace("/historico")}
                />
              </View>

              {ultimas.length === 0 ? (
                <EstadoVazio
                  icone="wallet-outline"
                  titulo="Nada por aqui ainda"
                  descricao="Registre sua primeira receita ou despesa para começar."
                  acaoTitulo="Nova transação"
                  acaoIcone="plus"
                  aoAcao={() => router.push("/nova-transacao?tipo=despesa")}
                />
              ) : (
                <View style={{ marginTop: espaco.xs }}>
                  {ultimas.map((transacao) => (
                    <TransacaoItem
                      key={transacao.id}
                      transacao={transacao}
                      aoPressionar={() => router.push(`/transacao/${transacao.id}`)}
                    />
                  ))}
                </View>
              )}
            </Cartao>

            <Texto
              variante="micro"
              cor="subtitle"
              style={{ textAlign: "center", opacity: 0.7 }}
            >
              Seus dados ficam apenas neste aparelho
            </Texto>
          </>
        )}
      </ScrollView>

      <FAB
        deslocamentoInferior={ESPACO_ABAS + 18}
        acoes={[
          {
            rotulo: "Nova receita",
            icone: "arrow-down-left",
            cor: tema.receita,
            aoPressionar: () => router.push("/nova-transacao?tipo=receita"),
          },
          {
            rotulo: "Nova despesa",
            icone: "arrow-up-right",
            cor: tema.despesa,
            aoPressionar: () => router.push("/nova-transacao?tipo=despesa"),
          },
        ]}
      />

      {seletorAberto && (
        <SeletorMes
          aoFechar={() => setSeletorAberto(false)}
          aoSelecionar={escolherMes}
        />
      )}
    </TelaComAbas>
  );
}
