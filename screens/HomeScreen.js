import { useCallback, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, Text, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { useFocusEffect, useRouter } from "expo-router";
import { useSQLiteContext } from "expo-sqlite";
import { styles } from "../styles";
import { colors } from "../colors";
import { obterResumo } from "../services/database";
import { formatarMoeda } from "../services/formato";
import MeuBotao from "../components/MeuBotao";
import { useAppContext, NOMES_TEMAS } from "../contexts/AppContext";

export default function HomeScreen() {
  const db = useSQLiteContext();
  const router = useRouter();
  const { temaAtual, tema, trocarTema } = useAppContext();
  const [resumo, setResumo] = useState({ receitas: 0, despesas: 0, saldo: 0 });
  const [carregando, setCarregando] = useState(true);
  const carregarResumo = useCallback(async () => {
    try {
      setCarregando(true);
      setResumo(await obterResumo(db));
    } catch (erro) {
      console.error("Erro ao carregar resumo:", erro);
    } finally {
      setCarregando(false);
    }
  }, [db]);

  useFocusEffect(useCallback(() => { carregarResumo(); }, [carregarResumo]));
  const saldoPositivo = resumo.saldo >= 0;

  return (
    <View style={[styles.container, { backgroundColor: tema.background }]}>
      <StatusBar style={temaAtual === "light" ? "dark" : "light"} />
      <ScrollView contentContainerStyle={[styles.pagePadding, { flexGrow: 1 }]}>
        <View style={[styles.pageContent, { flexGrow: 1 }]}>
          <View style={[styles.saldoCartao, { backgroundColor: tema.surface, borderColor: tema.border, borderWidth: 1, alignItems: "flex-start" }]}>
            <Text style={[styles.saldoRotulo, { color: tema.subtitle }]}>Saldo atual</Text>
            {carregando ? <ActivityIndicator color={tema.accent} /> : (
              <Text style={[styles.saldoValor, { color: saldoPositivo ? colors.receita : colors.despesa }]}>{formatarMoeda(resumo.saldo)}</Text>
            )}
          </View>
          <View style={[styles.resumoLinha, { alignSelf: "center" }]}>
            <View style={[styles.resumoCaixa, { backgroundColor: tema.surface, borderWidth: 1, borderColor: tema.border, marginRight: 5 }]}>
              <Text style={[styles.resumoRotulo, { color: tema.subtitle }]}>Receitas</Text>
              <Text style={[styles.resumoValor, { color: colors.receita }]} numberOfLines={1} adjustsFontSizeToFit>{formatarMoeda(resumo.receitas)}</Text>
            </View>
            <View style={[styles.resumoCaixa, { backgroundColor: tema.surface, borderWidth: 1, borderColor: tema.border, marginLeft: 5 }]}>
              <Text style={[styles.resumoRotulo, { color: tema.subtitle }]}>Despesas</Text>
              <Text style={[styles.resumoValor, { color: colors.despesa }]} numberOfLines={1} adjustsFontSizeToFit>{formatarMoeda(resumo.despesas)}</Text>
            </View>
          </View>
          <MeuBotao titulo="Nova transação" cor={tema.accent} corTexto={tema.accentText} onPress={() => router.push("/nova-transacao")} />
          <View style={{ flexDirection: "row", gap: 10, marginTop: 10 }}>
            <Pressable onPress={() => router.push("/historico")} style={{ flex: 1, minHeight: 48, justifyContent: "center", alignItems: "center", borderWidth: 1, borderColor: tema.border, borderRadius: 12 }}><Text style={{ color: tema.text, fontWeight: "600" }}>Histórico</Text></Pressable>
            <Pressable onPress={() => router.push("/resumo")} style={{ flex: 1, minHeight: 48, justifyContent: "center", alignItems: "center", borderWidth: 1, borderColor: tema.border, borderRadius: 12 }}><Text style={{ color: tema.text, fontWeight: "600" }}>Categorias</Text></Pressable>
          </View>
          <Pressable accessibilityRole="button" onPress={trocarTema} style={{ alignSelf: "center", padding: 14, marginTop: 6 }}>
            <Text style={{ color: tema.subtitle }}>Tema: {NOMES_TEMAS[temaAtual]} · tocar para alterar</Text>
          </Pressable>
          <Text style={[styles.rodape, { color: tema.subtitle, marginTop: "auto", paddingTop: 24 }]}>Desenvolvido por Júlio César</Text>
        </View>
      </ScrollView>
    </View>
  );
}
