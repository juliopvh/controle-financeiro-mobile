// RESUMO POR CATEGORIA
import { useCallback, useState } from "react";

import {
  View,
  Text,
  ScrollView,
  Pressable,
  ActivityIndicator,
} from "react-native";

import { useFocusEffect } from "@react-navigation/native";

import { useSQLiteContext } from "expo-sqlite";

import { colors } from "../colors";
import { styles } from "../styles";

import { useAppContext } from "../contexts/AppContext";

import { resumoPorCategoria } from "../services/database";
import { formatarMoeda } from "../services/formato";

export default function ResumoScreen() {
  const db = useSQLiteContext();

  const { tema } = useAppContext();

  // ESTADOS
  const [tipo, setTipo] = useState("despesa");

  const [dados, setDados] = useState([]);

  const [carregando, setCarregando] = useState(true);

  // ====================================
  // CARREGAR RESUMO POR CATEGORIA
  // ====================================

  const carregar = useCallback(async () => {
    try {
      setCarregando(true);

      const linhas = await resumoPorCategoria(db, tipo);

      setDados(linhas);
    } catch (erro) {
      console.error("Erro ao carregar resumo:", erro);
    } finally {
      setCarregando(false);
    }
  }, [db, tipo]);

  useFocusEffect(
    useCallback(() => {
      carregar();
    }, [carregar]),
  );

  const total = dados.reduce((soma, item) => soma + item.total, 0);

  const cor = tipo === "receita" ? colors.receita : colors.despesa;

  // ====================================
  // INTERFACE
  // ====================================

  return (
    <ScrollView
      contentContainerStyle={[
        styles.conteudo,
        { backgroundColor: tema.background },
      ]}
    >
      <View style={[styles.cartao, { backgroundColor: tema.surface }]}>
        <Text
          style={[styles.titulo, { color: tema.text, marginBottom: 15 }]}
        >
          Resumo por Categoria
        </Text>

        {/* RECEITAS / DESPESAS */}
        <View style={styles.chipsLinha}>
          {["receita", "despesa"].map((opcao) => {
            const ativo = tipo === opcao;

            const corOpcao =
              opcao === "receita" ? colors.receita : colors.despesa;

            return (
              <Pressable
                key={opcao}
                onPress={() => setTipo(opcao)}
                style={[
                  styles.chip,
                  {
                    borderColor: tema.border,
                    backgroundColor: ativo ? corOpcao : tema.inputBackground,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.chipTexto,
                    { color: ativo ? "#FFFFFF" : tema.text },
                  ]}
                >
                  {opcao === "receita" ? "Receitas" : "Despesas"}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {carregando ? (
          <ActivityIndicator color={tema.accent} />
        ) : (
          <>
            <Text
              style={{
                color: tema.subtitle,
                textAlign: "center",
                marginBottom: 15,
              }}
            >
              Total:{" "}
              <Text style={{ color: cor, fontWeight: "800" }}>
                {formatarMoeda(total)}
              </Text>
            </Text>

            {dados.length === 0 ? (
              <Text style={[styles.vazio, { color: tema.subtitle }]}>
                Nenhum registro deste tipo.
              </Text>
            ) : (
              dados.map((item) => {
                const percentual = total > 0 ? (item.total / total) * 100 : 0;

                return (
                  <View key={item.categoria} style={{ marginBottom: 14 }}>
                    <View
                      style={{
                        flexDirection: "row",
                        justifyContent: "space-between",
                        marginBottom: 4,
                      }}
                    >
                      <Text style={{ color: tema.text, fontWeight: "600" }}>
                        {item.categoria}
                      </Text>

                      <Text style={{ color: tema.text }}>
                        {formatarMoeda(item.total)}
                      </Text>
                    </View>

                    <View
                      style={[
                        styles.barraFundo,
                        { backgroundColor: tema.progressTrack },
                      ]}
                    >
                      <View
                        style={[
                          styles.barraProgresso,
                          { width: `${percentual}%`, backgroundColor: cor },
                        ]}
                      />
                    </View>

                    <Text
                      style={{
                        color: tema.subtitle,
                        fontSize: 12,
                        marginTop: 2,
                      }}
                    >
                      {Math.round(percentual)}% do total
                    </Text>
                  </View>
                );
              })
            )}
          </>
        )}
      </View>
    </ScrollView>
  );
}
