import { useCallback, useState } from "react";
import { ActivityIndicator, ScrollView, View } from "react-native";
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { useSQLiteContext } from "expo-sqlite";

import Cabecalho from "../components/Cabecalho";
import Cartao from "../components/Cartao";
import Dinheiro from "../components/Dinheiro";
import GraficoBarras from "../components/GraficoBarras";
import IconeCategoria from "../components/IconeCategoria";
import Texto from "../components/Texto";
import TransacaoItem from "../components/TransacaoItem";
import { infoCategoria } from "../constants/categorias";
import { useAppContext } from "../contexts/AppContext";
import {
  historicoCategoria,
  listarTransacoes,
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

export default function CategoriaScreen() {
  const db = useSQLiteContext();
  const router = useRouter();
  const params = useLocalSearchParams();
  const { tema, mes, usuarioId } = useAppContext();

  const nome = Array.isArray(params.nome) ? params.nome[0] : params.nome;
  const tipo = params.tipo === "receita" ? "receita" : "despesa";
  const info = infoCategoria(nome, tipo, tema);

  const [serie, setSerie] = useState([]);
  const [transacoes, setTransacoes] = useState([]);
  const [totalMes, setTotalMes] = useState(0);
  const [totalGeral, setTotalGeral] = useState(0);
  const [carregando, setCarregando] = useState(true);

  const carregar = useCallback(async () => {
    try {
      const intervalo = intervaloDoMes(mes);

      const [historico, lista, categorias] = await Promise.all([
        historicoCategoria(db, usuarioId, nome, { meses: 6, ate: mes }),
        listarTransacoes(db, usuarioId, {
          tipo,
          categorias: [nome],
          incluirIgnorados: true,
          ...intervalo,
        }),
        resumoPorCategoria(db, usuarioId, tipo, intervalo),
      ]);

      setSerie(
        historico.map((item) => ({
          ...item,
          rotulo: formatarMesAnoCurto(item.data).split("/")[0],
          valor: item.total,
          atual:
            paraData(item.data)?.getMonth() === paraData(mes)?.getMonth() &&
            paraData(item.data)?.getFullYear() === paraData(mes)?.getFullYear(),
        })),
      );

      setTransacoes(lista);

      const daCategoria = (categorias || []).find((item) => item.categoria === nome);
      const totalDoTipo = (categorias || []).reduce((soma, item) => soma + item.total, 0);

      setTotalMes(daCategoria?.total || 0);
      setTotalGeral(totalDoTipo);
    } catch (erro) {
      console.error("Erro ao carregar a categoria:", erro);
    } finally {
      setCarregando(false);
    }
  }, [db, mes, nome, tipo, usuarioId]);

  useFocusEffect(
    useCallback(() => {
      carregar();
    }, [carregar]),
  );

  const participacao = totalGeral > 0 ? (totalMes / totalGeral) * 100 : 0;
  const media = serie.length > 0 ? serie.reduce((soma, item) => soma + item.valor, 0) / serie.length : 0;
  const maior = serie.reduce((acc, item) => Math.max(acc, item.valor), 0);

  return (
    <View style={{ flex: 1, backgroundColor: tema.background }}>
      <Cabecalho voltar titulo={nome || "Categoria"} subtitulo="Últimos 6 meses" />

      <ScrollView
        contentContainerStyle={{
          padding: espaco.xl,
          paddingBottom: espaco.xxxl,
          gap: espaco.lg,
        }}
      >
        {carregando ? (
          <View style={{ paddingVertical: espaco.xxxl, alignItems: "center" }}>
            <ActivityIndicator color={tema.accent} />
          </View>
        ) : (
          <>
            <Cartao>
              <View style={{ flexDirection: "row", alignItems: "center", gap: espaco.md }}>
                <IconeCategoria categoria={info} tamanho={52} />

                <View style={{ flex: 1 }}>
                  <Texto variante="micro" cor="subtitle">
                    {formatarMesAno(mes).toUpperCase()}
                  </Texto>
                  <Dinheiro valor={totalMes} variante="titulo" cor={tipo === "receita" ? "receita" : "despesa"} />
                  <Texto variante="legenda" cor="subtitle">
                    {participacao > 0
                      ? `${Math.round(participacao)}% do total de ${
                          tipo === "receita" ? "receitas" : "despesas"
                        } do mês`
                      : "Sem lançamentos neste mês"}
                  </Texto>
                </View>
              </View>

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
                    backgroundColor: tema.surfaceAlt,
                    borderRadius: raio.sm,
                    padding: espaco.md,
                  }}
                >
                  <Texto variante="micro" cor="subtitle">
                    MÉDIA MENSAL
                  </Texto>
                  <Dinheiro valor={media} variante="corpoForte" />
                </View>

                <View
                  style={{
                    flex: 1,
                    backgroundColor: tema.surfaceAlt,
                    borderRadius: raio.sm,
                    padding: espaco.md,
                  }}
                >
                  <Texto variante="micro" cor="subtitle">
                    MAIOR MÊS
                  </Texto>
                  <Dinheiro valor={maior} variante="corpoForte" />
                </View>
              </View>
            </Cartao>

            <Cartao>
              <Texto variante="secao" style={{ marginBottom: espaco.md }}>
                Evolução
              </Texto>

              <GraficoBarras
                dados={serie}
                altura={120}
                serieUnica
                cor={info.cor}
                larguraBarra={14}
              />
            </Cartao>

            <Cartao>
              <Texto variante="secao" style={{ marginBottom: espaco.sm }}>
                Meses
              </Texto>

              {serie
                .slice()
                .reverse()
                .map((item) => (
                  <View
                    key={item.chave}
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "space-between",
                      paddingVertical: espaco.md,
                      borderBottomWidth: 1,
                      borderBottomColor: tema.border,
                    }}
                  >
                    <Texto variante="corpoForte">
                      {capitalizar(formatarMesAno(item.data))}
                    </Texto>
                    <Dinheiro valor={item.valor} variante="corpoForte" />
                  </View>
                ))}
            </Cartao>

            <Cartao>
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: espaco.xs,
                }}
              >
                <Texto variante="secao">Lançamentos do mês</Texto>
                <Texto variante="micro" cor="subtitle">
                  {transacoes.length} {transacoes.length === 1 ? "item" : "itens"}
                </Texto>
              </View>

              {transacoes.length === 0 ? (
                <Texto variante="legenda" cor="subtitle" style={{ paddingVertical: espaco.md }}>
                  Nenhum lançamento desta categoria neste mês.
                </Texto>
              ) : (
                transacoes.map((transacao) => (
                  <TransacaoItem
                    key={transacao.id}
                    transacao={transacao}
                    aoPressionar={() => router.push(`/transacao/${transacao.id}`)}
                  />
                ))
              )}
            </Cartao>
          </>
        )}
      </ScrollView>
    </View>
  );
}
