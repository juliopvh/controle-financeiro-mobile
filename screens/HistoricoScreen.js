import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  RefreshControl,
  SectionList,
  Switch,
  View,
} from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { useSQLiteContext } from "expo-sqlite";

import Botao from "../components/Botao";
import Cabecalho from "../components/Cabecalho";
import CampoTexto from "../components/CampoTexto";
import Chip from "../components/Chip";
import Dinheiro from "../components/Dinheiro";
import EstadoVazio from "../components/EstadoVazio";
import FAB from "../components/FAB";
import SeletorMes from "../components/SeletorMes";
import Sheet from "../components/Sheet";
import TelaComAbas, { ESPACO_ABAS } from "../components/TelaComAbas";
import Texto from "../components/Texto";
import TransacaoItem from "../components/TransacaoItem";
import { categoriasPorTipo } from "../constants/categorias";
import { useAppContext } from "../contexts/AppContext";
import {
  excluirTransacao,
  listarTransacoes,
} from "../services/database";
import {
  chaveDia,
  formatarCabecalhoDia,
  formatarMesAno,
  intervaloDoMes,
} from "../services/formato";
import { avisar, confirmar } from "../utils/confirmar";
import { corNoTema } from "../utils/cor";
import { espaco } from "../theme/tokens";

const FILTROS_TIPO = [
  { valor: "todas", rotulo: "Tudo" },
  { valor: "receita", rotulo: "Receitas" },
  { valor: "despesa", rotulo: "Despesas" },
];

const TODAS_CATEGORIAS = [
  ...categoriasPorTipo("despesa"),
  ...categoriasPorTipo("receita").filter(
    (item) => !categoriasPorTipo("despesa").some((outro) => outro.nome === item.nome),
  ),
];

export default function HistoricoScreen() {
  const db = useSQLiteContext();
  const router = useRouter();
  const {
    tema,
    mes,
    definirMes,
    esconderValores,
    alternarValores,
    usuarioId,
  } = useAppContext();

  const [transacoes, setTransacoes] = useState([]);
  const [busca, setBusca] = useState("");
  const [buscaAplicada, setBuscaAplicada] = useState("");
  const [tipo, setTipo] = useState("todas");
  const [categoriasSelecionadas, setCategoriasSelecionadas] = useState([]);
  const [incluirIgnorados, setIncluirIgnorados] = useState(false);
  const [carregando, setCarregando] = useState(true);
  const [atualizando, setAtualizando] = useState(false);
  const [seletorMesAberto, setSeletorMesAberto] = useState(false);
  const [filtrosAbertos, setFiltrosAbertos] = useState(false);

  // Debounce da busca para nao consultar o banco a cada tecla
  useEffect(() => {
    const timer = setTimeout(() => setBuscaAplicada(busca), 300);

    return () => clearTimeout(timer);
  }, [busca]);

  const carregar = useCallback(async () => {
    const intervalo = intervaloDoMes(mes);

    try {
      const lista = await listarTransacoes(db, usuarioId, {
        tipo,
        busca: buscaAplicada,
        categorias: categoriasSelecionadas,
        incluirIgnorados,
        ...intervalo,
      });

      setTransacoes(lista);
    } catch (erro) {
      console.error("Erro ao carregar o histórico:", erro);
      avisar({ titulo: "Erro", mensagem: "Não foi possível carregar o histórico." });
    } finally {
      setCarregando(false);
      setAtualizando(false);
    }
  }, [db, usuarioId, mes, tipo, buscaAplicada, categoriasSelecionadas, incluirIgnorados]);

  useFocusEffect(
    useCallback(() => {
      carregar();
    }, [carregar]),
  );

  const atualizar = useCallback(async () => {
    setAtualizando(true);
    await carregar();
  }, [carregar]);

  const secoes = useMemo(() => {
    const mapa = new Map();

    for (const transacao of transacoes) {
      const chave = chaveDia(transacao.data);

      if (!mapa.has(chave)) {
        mapa.set(chave, []);
      }

      mapa.get(chave).push(transacao);
    }

    return [...mapa.values()].map((itens) => ({
      titulo: formatarCabecalhoDia(itens[0].data),
      total: itens.reduce(
        (soma, item) => soma + (item.tipo === "receita" ? item.valor : -item.valor),
        0,
      ),
      data: itens,
    }));
  }, [transacoes]);

  const totais = useMemo(
    () =>
      transacoes.reduce(
        (resultado, item) => {
          if (item.ignorado) {
            return resultado;
          }

          if (item.tipo === "receita") {
            resultado.receitas += item.valor;
          } else {
            resultado.despesas += item.valor;
          }

          return resultado;
        },
        { receitas: 0, despesas: 0 },
      ),
    [transacoes],
  );

  const filtrosAtivos = categoriasSelecionadas.length + (incluirIgnorados ? 1 : 0);

  const alternarCategoria = (nome) => {
    setCategoriasSelecionadas((atuais) =>
      atuais.includes(nome) ? atuais.filter((item) => item !== nome) : [...atuais, nome],
    );
  };

  const excluir = (transacao) => {
    confirmar({
      titulo: "Excluir transação",
      mensagem: `Deseja excluir "${transacao.descricao}"?`,
      textoConfirmar: "Excluir",
      destrutivo: true,
      aoConfirmar: async () => {
        await excluirTransacao(db, usuarioId, transacao.id);
        await carregar();
      },
    });
  };


  return (
    <TelaComAbas>
      <Cabecalho
        titulo="Histórico"
        subtitulo={formatarMesAno(mes).toUpperCase()}
        iconeTitulo="chevron-down"
        aoTituloPressionar={() => setSeletorMesAberto(true)}
        acoes={[
          {
            icone: esconderValores ? "eye-off-outline" : "eye-outline",
            aoPressionar: alternarValores,
            rotulo: "Esconder valores",
          },
          {
            icone: "tune-variant",
            aoPressionar: () => setFiltrosAbertos(true),
            rotulo: "Filtros",
            badge: filtrosAtivos || undefined,
          },
        ]}
      />

      <View style={{ flex: 1 }}>
        <View style={{ paddingHorizontal: espaco.xl, paddingTop: espaco.md }}>
          <CampoTexto
            valor={busca}
            aoAlterar={setBusca}
            placeholder="Buscar descrição, categoria ou anotação"
            icone="magnify"
            returnKeyType="search"
            clearButtonMode="while-editing"
            style={{ marginBottom: espaco.md }}
          />

          <View style={{ flexDirection: "row", gap: espaco.sm }}>
            {FILTROS_TIPO.map((filtro) => (
              <Chip
                key={filtro.valor}
                rotulo={filtro.rotulo}
                ativo={tipo === filtro.valor}
                aoPressionar={() => setTipo(filtro.valor)}
                style={{ flex: 1, justifyContent: "center" }}
              />
            ))}
          </View>

          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              paddingVertical: espaco.md,
            }}
          >
            <View style={{ flexDirection: "row", gap: espaco.sm, alignItems: "center" }}>
              <Texto variante="micro" cor="subtitle">
                ENTRADAS
              </Texto>
              <Dinheiro valor={totais.receitas} variante="legendaForte" cor={tema.receita} />
            </View>

            <View style={{ flexDirection: "row", gap: espaco.sm, alignItems: "center" }}>
              <Texto variante="micro" cor="subtitle">
                SAÍDAS
              </Texto>
              <Dinheiro valor={totais.despesas} variante="legendaForte" />
            </View>
          </View>
        </View>

        {carregando ? (
          <View style={{ flex: 1, alignItems: "center", paddingTop: espaco.xxxl }}>
            <ActivityIndicator color={tema.accent} />
          </View>
        ) : (
          <SectionList
            sections={secoes}
            keyExtractor={(item) => String(item.id)}
            stickySectionHeadersEnabled={false}
            contentContainerStyle={{
              paddingHorizontal: espaco.lg,
              paddingBottom: ESPACO_ABAS + 90,
              flexGrow: 1,
            }}
            refreshControl={
              <RefreshControl
                refreshing={atualizando}
                onRefresh={atualizar}
                tintColor={tema.accent}
                colors={[tema.accent]}
              />
            }
            renderSectionHeader={({ section }) => (
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "center",
                  paddingHorizontal: espaco.sm,
                  paddingTop: espaco.lg,
                  paddingBottom: espaco.xs,
                }}
              >
                <Texto variante="micro" cor="subtitle" style={{ textTransform: "uppercase" }}>
                  {section.titulo}
                </Texto>
                <Texto variante="micro" cor="subtitle">
                  {section.data.length} {section.data.length === 1 ? "item" : "itens"}
                </Texto>
              </View>
            )}
            renderItem={({ item }) => (
              <TransacaoItem
                transacao={item}
                mostrarData={false}
                aoPressionar={() => router.push(`/transacao/${item.id}`)}
                aoPressionarLongo={() => excluir(item)}
              />
            )}
            ListEmptyComponent={
              <EstadoVazio
                icone={busca ? "magnify-close" : "tray-arrow-down"}
                titulo={busca ? "Nada encontrado" : "Mês sem lançamentos"}
                descricao={
                  busca
                    ? "Tente outro termo ou limpe os filtros."
                    : "Adicione uma receita ou despesa para ver o histórico deste mês."
                }
                acaoTitulo={busca ? undefined : "Nova transação"}
                acaoIcone="plus"
                aoAcao={() => router.push("/nova-transacao?tipo=despesa")}
              />
            }
          />
        )}
      </View>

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

      {seletorMesAberto && (
        <SeletorMes
          aoFechar={() => setSeletorMesAberto(false)}
          aoSelecionar={definirMes}
        />
      )}

      <Sheet
        visivel={filtrosAbertos}
        aoFechar={() => setFiltrosAbertos(false)}
        titulo="Filtrar transações"
      >
        <Texto variante="micro" cor="subtitle" style={{ marginBottom: espaco.sm }}>
          CATEGORIAS
        </Texto>

        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: espaco.sm }}>
          {TODAS_CATEGORIAS.map((categoria) => (
            <Chip
              key={categoria.nome}
              rotulo={categoria.nome}
              icone={categoria.icone}
              cor={corNoTema(categoria.cor, tema)}
              ativo={categoriasSelecionadas.includes(categoria.nome)}
              aoPressionar={() => alternarCategoria(categoria.nome)}
            />
          ))}
        </View>

        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            marginTop: espaco.xl,
            paddingVertical: espaco.sm,
          }}
        >
          <View style={{ flex: 1, marginRight: espaco.md }}>
            <Texto variante="corpoForte">Mostrar transações ignoradas</Texto>
            <Texto variante="legenda" cor="subtitle">
              Lançamentos marcados como "ignorar" ficam fora dos totais.
            </Texto>
          </View>

          <Switch
            value={incluirIgnorados}
            onValueChange={setIncluirIgnorados}
            trackColor={{ false: tema.border, true: tema.accent }}
            thumbColor={tema.surface}
          />
        </View>

        <View style={{ flexDirection: "row", gap: espaco.sm, marginTop: espaco.xl }}>
          <Botao
            titulo="Limpar filtros"
            variante="neutro"
            style={{ flex: 1 }}
            aoPressionar={() => {
              setCategoriasSelecionadas([]);
              setIncluirIgnorados(false);
            }}
          />
          <Botao
            titulo="Aplicar"
            icone="check"
            style={{ flex: 1 }}
            aoPressionar={() => setFiltrosAbertos(false)}
          />
        </View>
      </Sheet>
    </TelaComAbas>
  );
}
