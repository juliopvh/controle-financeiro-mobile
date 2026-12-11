import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  View,
} from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { useSQLiteContext } from "expo-sqlite";

import Cabecalho from "../components/Cabecalho";
import Cartao from "../components/Cartao";
import Chip from "../components/Chip";
import Dinheiro from "../components/Dinheiro";
import EstadoVazio from "../components/EstadoVazio";
import GraficoBarras from "../components/GraficoBarras";
import GraficoRosca from "../components/GraficoRosca";
import IconeCategoria from "../components/IconeCategoria";
import SeletorMes from "../components/SeletorMes";
import TelaComAbas, { ESPACO_ABAS } from "../components/TelaComAbas";
import Texto from "../components/Texto";
import { infoCategoria } from "../constants/categorias";
import { useAppContext } from "../contexts/AppContext";
import {
  evolucaoMensal,
  obterResumo,
  resumoPorCategoria,
} from "../services/database";
import {
  capitalizar,
  formatarMesAno,
  formatarMesAnoCurto,
  intervaloDoMes,
  paraData,
} from "../services/formato";
import { espaco, raio } from "../theme/tokens";

const ABAS = [
  { valor: "despesas", rotulo: "Despesas" },
  { valor: "receitas", rotulo: "Receitas" },
  { valor: "evolucao", rotulo: "Evolução" },
];

export default function AnalisesScreen() {
  const db = useSQLiteContext();
  const router = useRouter();
  const { tema, mes, definirMes, esconderValores, alternarValores, usuarioId } =
    useAppContext();

  const [aba, setAba] = useState("despesas");
  const [categorias, setCategorias] = useState({ despesa: [], receita: [] });
  const [resumo, setResumo] = useState({ receitas: 0, despesas: 0, saldo: 0 });
  const [evolucao, setEvolucao] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [atualizando, setAtualizando] = useState(false);
  const [seletorAberto, setSeletorAberto] = useState(false);

  const carregar = useCallback(async () => {
    const intervalo = intervaloDoMes(mes);

    try {
      const [novoResumo, despesas, receitas, serie] = await Promise.all([
        obterResumo(db, usuarioId, intervalo),
        resumoPorCategoria(db, usuarioId, "despesa", intervalo),
        resumoPorCategoria(db, usuarioId, "receita", intervalo),
        evolucaoMensal(db, usuarioId, { meses: 6, ate: mes }),
      ]);

      setResumo(novoResumo);
      setCategorias({ despesa: despesas, receita: receitas });
      setEvolucao(
        serie.map((item) => ({
          ...item,
          rotulo: formatarMesAnoCurto(item.data).split("/")[0],
        })),
      );
    } catch (erro) {
      console.error("Erro ao carregar análises:", erro);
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

  const tipo = aba === "receitas" ? "receita" : "despesa";
  const lista = categorias[tipo] || [];
  const totalLista = lista.reduce((soma, item) => soma + item.total, 0);
  const cor = tipo === "receita" ? tema.receita : tema.despesa;
  const corSuave = tipo === "receita" ? tema.receitaSuave : tema.despesaSuave;

  const fatias = lista.map((item) => ({
    rotulo: item.categoria,
    valor: item.total,
    cor: infoCategoria(item.categoria, tipo, tema).cor,
  }));

  const totalEvolucao = evolucao.reduce(
    (acc, item) => ({
      receitas: acc.receitas + item.receitas,
      despesas: acc.despesas + item.despesas,
    }),
    { receitas: 0, despesas: 0 },
  );

  return (
    <TelaComAbas>
      <Cabecalho
        titulo="Análises"
        subtitulo={formatarMesAno(mes).toUpperCase()}
        iconeTitulo="chevron-down"
        aoTituloPressionar={() => setSeletorAberto(true)}
        acoes={[
          {
            icone: esconderValores ? "eye-off-outline" : "eye-outline",
            aoPressionar: alternarValores,
            rotulo: "Esconder valores",
          },
        ]}
      />

      <ScrollView
        contentContainerStyle={{
          padding: espaco.xl,
          paddingBottom: ESPACO_ABAS + 40,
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
        <View style={{ flexDirection: "row", gap: espaco.sm }}>
          {ABAS.map((opcao) => (
            <Chip
              key={opcao.valor}
              rotulo={opcao.rotulo}
              ativo={aba === opcao.valor}
              aoPressionar={() => setAba(opcao.valor)}
              style={{ flex: 1, justifyContent: "center" }}
            />
          ))}
        </View>

        {carregando ? (
          <View style={{ paddingVertical: espaco.xxxl, alignItems: "center" }}>
            <ActivityIndicator color={tema.accent} />
          </View>
        ) : aba === "evolucao" ? (
          <>
            <Cartao>
              <Texto variante="secao" style={{ marginBottom: espaco.md }}>
                Últimos 6 meses
              </Texto>

              <GraficoBarras
                dados={evolucao}
                altura={130}
              />

              <View
                style={{
                  flexDirection: "row",
                  gap: espaco.sm,
                  marginTop: espaco.lg,
                }}
              >
                <View
                  style={{
                    flex: 1,
                    backgroundColor: tema.receitaSuave,
                    borderRadius: raio.sm,
                    padding: espaco.md,
                  }}
                >
                  <Texto variante="micro" cor="subtitle">
                    RECEITAS
                  </Texto>
                  <Dinheiro valor={totalEvolucao.receitas} variante="corpoForte" cor="receita" />
                </View>

                <View
                  style={{
                    flex: 1,
                    backgroundColor: tema.despesaSuave,
                    borderRadius: raio.sm,
                    padding: espaco.md,
                  }}
                >
                  <Texto variante="micro" cor="subtitle">
                    DESPESAS
                  </Texto>
                  <Dinheiro valor={totalEvolucao.despesas} variante="corpoForte" cor="despesa" />
                </View>
              </View>
            </Cartao>

            <Cartao>
              <Texto variante="secao" style={{ marginBottom: espaco.xs }}>
                Mês a mês
              </Texto>

              {evolucao
                .slice()
                .reverse()
                .map((item) => {
                  const saldo = item.receitas - item.despesas;

                  return (
                    <Pressable
                      key={item.chave}
                      accessibilityRole="button"
                      onPress={() => definirMes(paraData(item.data))}
                      style={({ pressed }) => [
                        {
                          flexDirection: "row",
                          alignItems: "center",
                          justifyContent: "space-between",
                          paddingVertical: espaco.md,
                          borderBottomWidth: 1,
                          borderBottomColor: tema.border,
                          opacity: pressed ? 0.6 : 1,
                        },
                      ]}
                    >
                      <View>
                        <Texto variante="corpoForte">
                          {capitalizar(formatarMesAno(item.data))}
                        </Texto>
                      </View>

                      <Dinheiro
                        valor={saldo}
                        variante="corpoForte"
                        cor={saldo === 0 ? "subtitle" : saldo > 0 ? "receita" : "despesa"}
                      />
                    </Pressable>
                  );
                })}
            </Cartao>
          </>
        ) : lista.length === 0 ? (
          <Cartao>
            <EstadoVazio
              icone={tipo === "receita" ? "cash-plus" : "chart-donut"}
              titulo={tipo === "receita" ? "Sem receitas neste mês" : "Sem despesas neste mês"}
              descricao={
                tipo === "receita"
                  ? "Registre uma entrada para ver a distribuição por categoria."
                  : "Registre uma despesa para ver a distribuição por categoria."
              }
              acaoTitulo="Nova transação"
              acaoIcone="plus"
              aoAcao={() => router.push(`/nova-transacao?tipo=${tipo}`)}
            />
          </Cartao>
        ) : (
          <>
            <Cartao>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: espaco.lg,
                }}
              >
                <GraficoRosca dados={fatias} tamanho={138} espessura={17}>
                  <Texto variante="micro" cor="subtitle">
                    TOTAL
                  </Texto>
                  <Dinheiro valor={totalLista} variante="legendaForte" />
                </GraficoRosca>

                <View style={{ flex: 1, gap: espaco.sm }}>
                  <View
                    style={{
                      alignSelf: "flex-start",
                      backgroundColor: corSuave,
                      borderRadius: raio.sm,
                      paddingVertical: espaco.sm,
                      paddingHorizontal: espaco.md,
                    }}
                  >
                    <Texto variante="micro" cor="subtitle">
                      {tipo === "receita" ? "RECEITAS DO MÊS" : "DESPESAS DO MÊS"}
                    </Texto>
                    <Dinheiro
                      valor={tipo === "receita" ? resumo.receitas : resumo.despesas}
                      variante="secao"
                      cor={tipo === "receita" ? "receita" : "despesa"}
                    />
                  </View>

                  <Texto variante="legenda" cor="subtitle">
                    {lista.length === 1
                      ? "1 categoria"
                      : `${lista.length} categorias`}
                  </Texto>
                </View>
              </View>
            </Cartao>

            <Cartao>
              <Texto variante="secao" style={{ marginBottom: espaco.sm }}>
                Por categoria
              </Texto>

              {lista.map((item) => {
                const info = infoCategoria(item.categoria, tipo, tema);
                const percentual =
                  totalLista > 0 ? (item.total / totalLista) * 100 : 0;

                return (
                  <Pressable
                    key={item.categoria}
                    accessibilityRole="button"
                    accessibilityLabel={`${item.categoria}, ${percentual.toFixed(0)} por cento`}
                    onPress={() =>
                      router.push(
                        `/categoria/${encodeURIComponent(item.categoria)}?tipo=${tipo}`,
                      )
                    }
                    style={({ pressed }) => [
                      {
                        paddingVertical: espaco.sm,
                        opacity: pressed ? 0.6 : 1,
                      },
                    ]}
                  >
                    <View
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        gap: espaco.md,
                      }}
                    >
                      <IconeCategoria categoria={info} tamanho={38} />

                      <View style={{ flex: 1, minWidth: 0 }}>
                        <View
                          style={{
                            flexDirection: "row",
                            justifyContent: "space-between",
                            gap: espaco.sm,
                          }}
                        >
                          <Texto variante="corpoForte" numberOfLines={1} style={{ flex: 1 }}>
                            {item.categoria}
                          </Texto>
                          <Dinheiro valor={item.total} variante="corpoForte" />
                        </View>

                        <View
                          style={{
                            flexDirection: "row",
                            alignItems: "center",
                            gap: espaco.sm,
                            marginTop: 5,
                          }}
                        >
                          <View
                            style={{
                              flex: 1,
                              height: 6,
                              borderRadius: 3,
                              backgroundColor: tema.progressTrack,
                              overflow: "hidden",
                            }}
                          >
                            <View
                              style={{
                                width: `${Math.min(100, percentual)}%`,
                                height: "100%",
                                borderRadius: 3,
                                backgroundColor: info.cor,
                              }}
                            />
                          </View>

                          <Texto variante="micro" cor="subtitle" style={{ width: 34, textAlign: "right" }}>
                            {Math.round(percentual)}%
                          </Texto>
                        </View>
                      </View>
                    </View>
                  </Pressable>
                );
              })}
            </Cartao>
          </>
        )}
      </ScrollView>

      {seletorAberto && (
        <SeletorMes
          aoFechar={() => setSeletorAberto(false)}
          aoSelecionar={definirMes}
        />
      )}
    </TelaComAbas>
  );
}
