import { useCallback, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, Text, View } from "react-native";
import { useFocusEffect } from "expo-router";
import { useSQLiteContext } from "expo-sqlite";
import { colors } from "../colors";
import { styles } from "../styles";
import { useAppContext } from "../contexts/AppContext";
import { resumoPorCategoria } from "../services/database";
import { formatarMoeda } from "../services/formato";

export default function ResumoScreen() {
  const db = useSQLiteContext();
  const { tema } = useAppContext();
  const [tipo, setTipo] = useState("despesa");
  const [dados, setDados] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const carregar = useCallback(async () => {
    try {
      setCarregando(true);
      setDados(await resumoPorCategoria(db, tipo));
    } catch (erro) {
      console.error("Erro ao carregar resumo:", erro);
    } finally {
      setCarregando(false);
    }
  }, [db, tipo]);
  useFocusEffect(useCallback(() => { carregar(); }, [carregar]));
  const total = dados.reduce((soma, item) => soma + item.total, 0);
  const cor = tipo === "receita" ? colors.receita : colors.despesa;

  return (
    <ScrollView contentContainerStyle={[styles.pagePadding, { flexGrow: 1, backgroundColor: tema.background }]}>
      <View style={[styles.pageContent, styles.cartao, { backgroundColor: tema.surface, borderColor: tema.border }]}>
        <View style={[styles.chipsLinha, { marginBottom: 20 }]}>
          {[{ value: "receita", label: "Receitas" }, { value: "despesa", label: "Despesas" }].map(({ value, label }) => {
            const ativo = tipo === value;
            const corOpcao = value === "receita" ? colors.receita : colors.despesa;
            return <Pressable key={value} accessibilityRole="button" accessibilityState={{ selected: ativo }} onPress={() => setTipo(value)} style={[styles.chip, { flex: 1, alignItems: "center", borderColor: ativo ? corOpcao : tema.border, backgroundColor: ativo ? corOpcao : tema.inputBackground }]}><Text style={[styles.chipTexto, { color: ativo ? "#FFFFFF" : tema.text }]}>{label}</Text></Pressable>;
          })}
        </View>
        {carregando ? <ActivityIndicator color={tema.accent} style={{ margin: 20 }} /> : <>
          <Text style={{ color: tema.subtitle, marginBottom: 18 }}>Total <Text style={{ color: cor, fontWeight: "800", fontSize: 20 }}>{formatarMoeda(total)}</Text></Text>
          {dados.length === 0 ? <Text style={[styles.vazio, { color: tema.subtitle, marginTop: 12 }]}>Nenhum registro neste período.</Text> : dados.map((item) => {
            const percentual = total > 0 ? (item.total / total) * 100 : 0;
            return <View key={item.categoria} style={{ marginBottom: 18 }}>
              <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 7, gap: 12 }}>
                <Text style={{ color: tema.text, fontWeight: "600", flex: 1 }} numberOfLines={1}>{item.categoria}</Text>
                <Text style={{ color: tema.text, fontVariant: ["tabular-nums"] }}>{formatarMoeda(item.total)}</Text>
              </View>
              <View style={[styles.barraFundo, { backgroundColor: tema.progressTrack }]}><View style={[styles.barraProgresso, { width: `${Math.min(percentual, 100)}%`, backgroundColor: cor }]} /></View>
              <Text style={{ color: tema.subtitle, fontSize: 12, marginTop: 5 }}>{Math.round(percentual)}%</Text>
            </View>;
          })}
        </>}
      </View>
    </ScrollView>
  );
}
