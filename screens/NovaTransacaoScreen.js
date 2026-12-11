import { useEffect, useMemo, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Switch,
  View,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useSQLiteContext } from "expo-sqlite";

import Botao from "../components/Botao";
import Cabecalho from "../components/Cabecalho";
import CampoDinheiro from "../components/CampoDinheiro";
import CampoTexto from "../components/CampoTexto";
import Cartao from "../components/Cartao";
import Chip from "../components/Chip";
import SeletorData from "../components/SeletorData";
import Texto from "../components/Texto";
import { categoriasPorTipo, categoriasParaEdicao } from "../constants/categorias";
import { useAppContext } from "../contexts/AppContext";
import {
  atualizarTransacao,
  obterTransacao,
  salvarTransacao,
} from "../services/database";
import { formatarData, paraData } from "../services/formato";
import { espaco, raio } from "../theme/tokens";
import { corDoTexto } from "../utils/cor";

const TIPOS = [
  { valor: "despesa", rotulo: "Despesa", icone: "arrow-up-right" },
  { valor: "receita", rotulo: "Receita", icone: "arrow-down-left" },
];

export default function NovaTransacaoScreen() {
  const db = useSQLiteContext();
  const router = useRouter();
  const params = useLocalSearchParams();
  const { tema, usuarioId } = useAppContext();

  const idEdicao = params.id ? Number(params.id) : null;
  const tipoInicial = params.tipo === "receita" ? "receita" : "despesa";

  const [tipo, setTipo] = useState(tipoInicial);
  const [valor, setValor] = useState(0);
  const [descricao, setDescricao] = useState("");
  const [categoria, setCategoria] = useState(categoriasPorTipo(tipoInicial)[0].nome);
  const [data, setData] = useState(new Date());
  const [anotacao, setAnotacao] = useState("");
  const [ignorado, setIgnorado] = useState(false);
  const [calendarioAberto, setCalendarioAberto] = useState(false);
  const [mensagem, setMensagem] = useState("");
  const [salvando, setSalvando] = useState(false);
  const [carregando, setCarregando] = useState(!!idEdicao);

  // Carrega o registro quando a tela e aberta em modo de edicao
  useEffect(() => {
    if (!idEdicao) {
      return;
    }

    let ativo = true;

    obterTransacao(db, usuarioId, idEdicao)
      .then((registro) => {
        if (!ativo || !registro) {
          return;
        }

        setTipo(registro.tipo);
        setValor(Math.abs(Number(registro.valor) || 0));
        setDescricao(registro.descricao || "");
        setCategoria(registro.categoria || categoriasPorTipo(registro.tipo)[0].nome);
        setData(paraData(registro.data) || new Date());
        setAnotacao(registro.anotacao || "");
        setIgnorado(!!registro.ignorado);
      })
      .catch(() => setMensagem("Não foi possível carregar a transação."))
      .finally(() => setCarregando(false));

    return () => {
      ativo = false;
    };
  }, [db, idEdicao, usuarioId]);

  const categorias = useMemo(
    () => categoriasParaEdicao(tipo, idEdicao ? categoria : null, tema),
    [tipo, idEdicao, categoria, tema],
  );

  const escolherTipo = (novoTipo) => {
    if (novoTipo === tipo) {
      return;
    }

    setTipo(novoTipo);
    setCategoria(categoriasPorTipo(novoTipo)[0].nome);
  };

  const salvar = async () => {
    setMensagem("");

    if (!descricao.trim()) {
      setMensagem("Informe uma descrição.");
      return;
    }

    if (!Number.isFinite(valor) || valor <= 0) {
      setMensagem("Informe um valor maior que zero.");
      return;
    }

    if (!categoria) {
      setMensagem("Escolha uma categoria.");
      return;
    }

    setSalvando(true);

    try {
      const dados = {
        descricao: descricao.trim(),
        valor,
        tipo,
        categoria,
        data: (data || new Date()).toISOString(),
        anotacao: anotacao.trim() || null,
        ignorado: ignorado ? 1 : 0,
      };

      if (idEdicao) {
        await atualizarTransacao(db, usuarioId, idEdicao, dados);
      } else {
        await salvarTransacao(db, usuarioId, dados);
      }

      if (router.canGoBack()) {
        router.back();
      } else {
        router.replace("/");
      }
    } catch (erro) {
      console.error("Erro ao salvar transação:", erro);
      setMensagem("Não foi possível salvar a transação.");
    } finally {
      setSalvando(false);
    }
  };

  const corTipo = tipo === "receita" ? tema.receita : tema.despesa;

  return (
    <View style={{ flex: 1, backgroundColor: tema.background }}>
      <Cabecalho
        voltar
        titulo={idEdicao ? "Editar transação" : "Nova transação"}
        subtitulo={idEdicao ? "Ajuste os dados" : "Registre um lançamento"}
      />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={{
            padding: espaco.xl,
            paddingBottom: espaco.xxxl,
            gap: espaco.lg,
          }}
          keyboardShouldPersistTaps="handled"
        >
          {carregando ? (
            <Cartao>
              <Texto variante="legenda" cor="subtitle">
                Carregando transação...
              </Texto>
            </Cartao>
          ) : (
            <>
              <View
                style={{
                  flexDirection: "row",
                  backgroundColor: tema.surfaceAlt,
                  borderRadius: raio.md,
                  padding: 4,
                  gap: 4,
                }}
              >
                {TIPOS.map((opcao) => {
                  const ativo = tipo === opcao.valor;

                  return (
                    <Pressable
                      key={opcao.valor}
                      accessibilityRole="button"
                      accessibilityState={{ selected: ativo }}
                      onPress={() => escolherTipo(opcao.valor)}
                      style={({ pressed }) => [
                        {
                          flex: 1,
                          flexDirection: "row",
                          alignItems: "center",
                          justifyContent: "center",
                          gap: 6,
                          paddingVertical: espaco.md,
                          borderRadius: raio.sm + 2,
                          backgroundColor: ativo ? corTipo : "transparent",
                          opacity: pressed ? 0.8 : 1,
                        },
                      ]}
                    >
                      <Texto
                        variante="legendaForte"
                        style={{ color: ativo ? corDoTexto(corTipo) : tema.subtitle }}
                      >
                        {opcao.rotulo}
                      </Texto>
                    </Pressable>
                  );
                })}
              </View>

              <Cartao>
                <Texto variante="micro" cor="subtitle" style={{ marginBottom: espaco.sm }}>
                  VALOR
                </Texto>

                <CampoDinheiro valor={valor} aoAlterar={setValor} grande />

                <View style={{ marginTop: espaco.lg }}>
                  <CampoTexto
                    titulo="Descrição"
                    valor={descricao}
                    aoAlterar={setDescricao}
                    placeholder={
                      tipo === "receita" ? "Ex.: Salário, freelance" : "Ex.: Mercado, aluguel"
                    }
                    icone="text"
                    returnKeyType="next"
                    maxLength={80}
                    style={{ marginBottom: 0 }}
                  />
                </View>
              </Cartao>

              <Cartao>
                <Texto variante="secao" style={{ marginBottom: espaco.sm }}>
                  Categoria
                </Texto>

                <View style={{ flexDirection: "row", flexWrap: "wrap", gap: espaco.sm }}>
                  {categorias.map((item) => (
                    <Chip
                      key={item.nome}
                      rotulo={item.nome}
                      icone={item.icone}
                      cor={item.cor}
                      ativo={categoria === item.nome}
                      aoPressionar={() => setCategoria(item.nome)}
                    />
                  ))}
                </View>
              </Cartao>

              <Cartao semBorda>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Alterar data"
                  onPress={() => setCalendarioAberto(true)}
                  style={({ pressed }) => [
                    {
                      flexDirection: "row",
                      alignItems: "center",
                      gap: espaco.md,
                      opacity: pressed ? 0.7 : 1,
                    },
                  ]}
                >
                  <View style={{ flex: 1 }}>
                    <Texto variante="micro" cor="subtitle">
                      DATA
                    </Texto>
                    <Texto variante="corpoForte" style={{ marginTop: 2 }}>
                      {formatarData(data)}
                    </Texto>
                  </View>

                  <Texto variante="legendaForte" cor="accent">
                    Alterar
                  </Texto>
                </Pressable>

                <View
                  style={{
                    height: 1,
                    backgroundColor: tema.border,
                    marginVertical: espaco.lg,
                  }}
                />

                <CampoTexto
                  titulo="Anotação (opcional)"
                  valor={anotacao}
                  aoAlterar={setAnotacao}
                  placeholder="Ex.: compra parcelada, reembolso pendente"
                  icone="pencil-outline"
                  multiline
                  maxLength={200}
                  style={{ marginBottom: 0 }}
                />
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
                    <Texto variante="corpoForte">Ignorar nos totais</Texto>
                    <Texto variante="legenda" cor="subtitle">
                      Use para transferências entre contas próprias. O lançamento continua no
                      histórico, mas não entra nos resumos.
                    </Texto>
                  </View>

                  <Switch
                    value={ignorado}
                    onValueChange={setIgnorado}
                    trackColor={{ false: tema.border, true: tema.accent }}
                    thumbColor={tema.surface}
                  />
                </View>
              </Cartao>

              {!!mensagem && (
                <Texto
                  variante="legendaForte"
                  cor="despesa"
                  accessibilityRole="alert"
                  style={{ textAlign: "center" }}
                >
                  {mensagem}
                </Texto>
              )}

              <Botao
                titulo={idEdicao ? "Salvar alterações" : "Salvar transação"}
                icone="check"
                aoPressionar={salvar}
                carregando={salvando}
              />

              <Botao
                titulo="Cancelar"
                variante="texto"
                tamanho="pequeno"
                aoPressionar={() => (router.canGoBack() ? router.back() : router.replace("/"))}
              />
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>

      {calendarioAberto && (
        <SeletorData
          data={data}
          aoFechar={() => setCalendarioAberto(false)}
          aoSelecionar={(novaData) => setData(novaData)}
        />
      )}
    </View>
  );
}
