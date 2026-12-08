// HISTÓRICO - LISTA, BUSCA E FILTRO DE TRANSAÇÕES
import { useCallback, useState } from "react";

import {
  View,
  Text,
  FlatList,
  Pressable,
  Alert,
  ActivityIndicator,
  TextInput,
} from "react-native";

import { useFocusEffect } from "@react-navigation/native";

import { useSQLiteContext } from "expo-sqlite";

import { colors } from "../colors";
import { styles } from "../styles";

import TransacaoCard from "../components/TransacaoCard";

// IMPORTANDO O CONTEXTO GLOBAL (TEMA)
import { useAppContext } from "../contexts/AppContext";

import {
  listarTransacoes,
  excluirTransacao,
  limparTransacoes,
} from "../services/database";

import { formatarMoeda } from "../services/formato";

const FILTROS = [
  { valor: "todas", rotulo: "Todas" },
  { valor: "receita", rotulo: "Receitas" },
  { valor: "despesa", rotulo: "Despesas" },
];

export default function HistoricoScreen({ navigation }) {
  // TEMA GLOBAL
  const { tema } = useAppContext();

  // CONECTANDO AO BANCO
  const db = useSQLiteContext();

  // ESTADOS
  const [transacoes, setTransacoes] = useState([]);

  const [carregando, setCarregando] = useState(true);

  const [filtro, setFiltro] = useState("todas");

  const [busca, setBusca] = useState("");

  // ==================================
  // CARREGAR HISTÓRICO DO SQLITE
  // ==================================

  const carregar = useCallback(async () => {
    try {
      setCarregando(true);

      const dados = await listarTransacoes(db, { tipo: filtro, busca });

      setTransacoes(dados);
    } catch (erro) {
      console.error(erro);

      Alert.alert("Erro", "Não foi possível carregar o histórico.");
    } finally {
      setCarregando(false);
    }
  }, [db, filtro, busca]);

  // ATUALIZAR AO ABRIR A TELA (ou quando filtro/busca mudarem)
  useFocusEffect(
    useCallback(() => {
      carregar();
    }, [carregar]),
  );

  // ==================================
  // EXCLUIR UMA TRANSAÇÃO
  // ==================================

  const remover = (id) => {
    Alert.alert(
      "Excluir transação",
      "Deseja realmente excluir esta transação?",
      [
        {
          text: "Cancelar",
          style: "cancel",
        },
        {
          text: "Excluir",
          style: "destructive",
          onPress: async () => {
            try {
              await excluirTransacao(db, id);

              await carregar();
            } catch (erro) {
              console.error(erro);

              Alert.alert("Erro", "Não foi possível excluir.");
            }
          },
        },
      ],
    );
  };

  // ==================================
  // LIMPAR TODO O HISTÓRICO
  // ==================================

  const apagarTudo = () => {
    Alert.alert(
      "Limpar histórico",
      "Deseja apagar todos os registros?",
      [
        {
          text: "Cancelar",
          style: "cancel",
        },
        {
          text: "Apagar tudo",
          style: "destructive",
          onPress: async () => {
            try {
              await limparTransacoes(db);

              setTransacoes([]);
            } catch (erro) {
              console.error(erro);

              Alert.alert("Erro", "Não foi possível limpar o histórico.");
            }
          },
        },
      ],
    );
  };

  // ==================================
  // TOTAIS DO FILTRO ATUAL
  // ==================================

  const totalReceitas = transacoes
    .filter((item) => item.tipo === "receita")
    .reduce((soma, item) => soma + item.valor, 0);

  const totalDespesas = transacoes
    .filter((item) => item.tipo === "despesa")
    .reduce((soma, item) => soma + item.valor, 0);

  // ==================================
  // APRESENTAR CADA TRANSAÇÃO
  // ==================================

  const renderItem = ({ item }) => (
    <TransacaoCard
      transacao={item}
      tema={tema}
      aoEditar={() =>
        navigation.navigate("EditarTransacao", {
          transacao: item,
        })
      }
      aoExcluir={() => remover(item.id)}
    />
  );

  // ==================================
  // INTERFACE
  // ==================================

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: tema.background,
        padding: 16,
      }}
    >
      <Text
        style={[
          styles.titulo,
          { color: tema.text, marginBottom: 12 },
        ]}
      >
        Histórico
      </Text>

      {/* BUSCA */}
      <TextInput
        style={[
          styles.busca,
          {
            backgroundColor: tema.inputBackground,
            borderColor: tema.border,
            color: tema.text,
          },
        ]}
        placeholder="Buscar por descrição ou categoria"
        placeholderTextColor={tema.subtitle}
        value={busca}
        onChangeText={setBusca}
      />

      {/* FILTROS */}
      <View style={styles.chipsLinha}>
        {FILTROS.map((opcao) => {
          const ativo = filtro === opcao.valor;

          return (
            <Pressable
              key={opcao.valor}
              onPress={() => setFiltro(opcao.valor)}
              style={[
                styles.chip,
                {
                  borderColor: tema.border,
                  backgroundColor: ativo ? tema.accent : tema.inputBackground,
                },
              ]}
            >
              <Text
                style={[
                  styles.chipTexto,
                  { color: ativo ? tema.accentText : tema.text },
                ]}
              >
                {opcao.rotulo}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* TOTAIS DO FILTRO */}
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          marginBottom: 10,
        }}
      >
        <Text style={{ color: colors.receita, fontWeight: "700" }}>
          + {formatarMoeda(totalReceitas)}
        </Text>

        <Text style={{ color: colors.despesa, fontWeight: "700" }}>
          - {formatarMoeda(totalDespesas)}
        </Text>
      </View>

      {/* LISTA */}
      {carregando ? (
        <ActivityIndicator size="large" color={tema.accent} />
      ) : (
        <FlatList
          style={{ flex: 1 }}
          data={transacoes}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderItem}
          ListEmptyComponent={
            <Text style={[styles.vazio, { color: tema.subtitle }]}>
              Nenhuma transação encontrada. Adicione a primeira!
            </Text>
          }
        />
      )}

      {/* LIMPAR HISTÓRICO */}
      {!carregando && transacoes.length > 0 && (
        <Pressable
          style={{
            backgroundColor: colors.danger,
            padding: 15,
            borderRadius: 12,
            alignItems: "center",
            marginTop: 10,
          }}
          onPress={apagarTudo}
        >
          <Text
            style={{
              color: "#FFFFFF",
              fontWeight: "bold",
            }}
          >
            Limpar todo o histórico
          </Text>
        </Pressable>
      )}
    </View>
  );
}
