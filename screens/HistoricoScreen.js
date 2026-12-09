import { useCallback, useState } from "react";
import { ActivityIndicator, Alert, FlatList, Pressable, Text, TextInput, View } from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { useSQLiteContext } from "expo-sqlite";
import { colors } from "../colors";
import { styles } from "../styles";
import TransacaoCard from "../components/TransacaoCard";
import { useAppContext } from "../contexts/AppContext";
import { listarTransacoes, excluirTransacao, limparTransacoes } from "../services/database";
import { formatarMoeda } from "../services/formato";

const FILTROS = [
  { valor: "todas", rotulo: "Todas" },
  { valor: "receita", rotulo: "Receitas" },
  { valor: "despesa", rotulo: "Despesas" },
];

export default function HistoricoScreen() {
  const { tema } = useAppContext();
  const db = useSQLiteContext();
  const router = useRouter();
  const [transacoes, setTransacoes] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [filtro, setFiltro] = useState("todas");
  const [busca, setBusca] = useState("");
  const carregar = useCallback(async () => {
    try {
      setCarregando(true);
      setTransacoes(await listarTransacoes(db, { tipo: filtro, busca }));
    } catch (erro) {
      console.error(erro);
      Alert.alert("Erro", "Não foi possível carregar o histórico.");
    } finally {
      setCarregando(false);
    }
  }, [db, filtro, busca]);
  useFocusEffect(useCallback(() => { carregar(); }, [carregar]));

  const remover = (id) => Alert.alert("Excluir transação", "Deseja realmente excluir esta transação?", [
    { text: "Cancelar", style: "cancel" },
    { text: "Excluir", style: "destructive", onPress: async () => { await excluirTransacao(db, id); await carregar(); } },
  ]);
  const apagarTudo = () => Alert.alert("Limpar histórico", "Deseja apagar todos os registros?", [
    { text: "Cancelar", style: "cancel" },
    { text: "Apagar tudo", style: "destructive", onPress: async () => { await limparTransacoes(db); setTransacoes([]); } },
  ]);
  const totalReceitas = transacoes.filter((item) => item.tipo === "receita").reduce((soma, item) => soma + item.valor, 0);
  const totalDespesas = transacoes.filter((item) => item.tipo === "despesa").reduce((soma, item) => soma + item.valor, 0);

  return (
    <View style={{ flex: 1, backgroundColor: tema.background, paddingHorizontal: 16, paddingTop: 14, alignItems: "center" }}>
      <View style={{ width: "100%", maxWidth: 640, flex: 1 }}>
        <TextInput
          accessibilityLabel="Buscar transações"
          style={[styles.busca, { backgroundColor: tema.inputBackground, borderColor: tema.border, color: tema.text, marginBottom: 10 }]}
          placeholder="Buscar descrição ou categoria"
          placeholderTextColor={tema.subtitle}
          value={busca}
          onChangeText={setBusca}
          returnKeyType="search"
          clearButtonMode="while-editing"
        />
        <View style={[styles.chipsLinha, { marginBottom: 8 }]}>
          {FILTROS.map(({ valor, rotulo }) => {
            const ativo = filtro === valor;
            return <Pressable key={valor} accessibilityRole="button" accessibilityState={{ selected: ativo }} onPress={() => setFiltro(valor)} style={[styles.chip, { borderColor: ativo ? tema.accent : tema.border, backgroundColor: ativo ? tema.accent : tema.inputBackground }]}><Text style={[styles.chipTexto, { color: ativo ? tema.accentText : tema.text }]}>{rotulo}</Text></Pressable>;
          })}
        </View>
        <View style={{ flexDirection: "row", justifyContent: "space-between", paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: tema.border, marginBottom: 8 }}>
          <Text style={{ color: colors.receita, fontWeight: "600" }}>↑ {formatarMoeda(totalReceitas)}</Text>
          <Text style={{ color: colors.despesa, fontWeight: "600" }}>↓ {formatarMoeda(totalDespesas)}</Text>
        </View>
        {carregando ? <ActivityIndicator style={{ marginTop: 30 }} size="large" color={tema.accent} /> : (
          <FlatList
            data={transacoes}
            keyExtractor={(item) => String(item.id)}
            renderItem={({ item }) => <TransacaoCard transacao={item} tema={tema} aoEditar={() => router.push(`/transacao/${item.id}`)} aoExcluir={() => remover(item.id)} />}
            contentContainerStyle={{ paddingBottom: 18, flexGrow: 1 }}
            keyboardShouldPersistTaps="handled"
            ListEmptyComponent={<Text style={[styles.vazio, { color: tema.subtitle }]}>{busca ? "Nenhuma transação encontrada." : "Seu histórico aparecerá aqui."}</Text>}
            ListFooterComponent={transacoes.length > 0 ? <Pressable onPress={apagarTudo} style={{ alignSelf: "center", padding: 12, marginTop: 4 }}><Text style={{ color: colors.danger, fontWeight: "600" }}>Limpar histórico</Text></Pressable> : null}
          />
        )}
      </View>
    </View>
  );
}
