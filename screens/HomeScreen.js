// DASHBOARD - MEU DINHEIRO
import { useCallback, useState } from "react";

import { StatusBar } from "expo-status-bar";

import {
  View,
  Text,
  ScrollView,
  TextInput,
  ActivityIndicator,
} from "react-native";

import { useFocusEffect } from "@react-navigation/native";

import { useSQLiteContext } from "expo-sqlite";

// IMPORTANDO ESTILOS E CORES
import { styles } from "../styles";
import { colors } from "../colors";

// IMPORTANDO SERVIÇOS
import { obterResumo } from "../services/database";
import { formatarMoeda } from "../services/formato";

// IMPORTANDO COMPONENTE REUTILIZÁVEL
import MeuBotao from "../components/MeuBotao";

// IMPORTANDO O CONTEXTO GLOBAL (TEMA E NOME)
import { useAppContext, NOMES_TEMAS } from "../contexts/AppContext";

export default function HomeScreen({ navigation }) {
  const db = useSQLiteContext();

  // TEMA E NOME VÊM DO CONTEXTO GLOBAL
  const {
    temaAtual,
    tema,
    proximoTema,
    trocarTema,
    nomeUsuario,
    setNomeUsuario,
  } = useAppContext();

  // ESTADO DO RESUMO FINANCEIRO
  const [resumo, setResumo] = useState({
    receitas: 0,
    despesas: 0,
    saldo: 0,
  });

  const [carregando, setCarregando] = useState(true);

  // =======================================
  // CARREGAR SALDO E TOTAIS DO SQLITE
  // =======================================

  const carregarResumo = useCallback(async () => {
    try {
      setCarregando(true);

      const dados = await obterResumo(db);

      setResumo(dados);
    } catch (erro) {
      console.error("Erro ao carregar resumo:", erro);
    } finally {
      setCarregando(false);
    }
  }, [db]);

  // ATUALIZAR AO ABRIR A TELA
  useFocusEffect(
    useCallback(() => {
      carregarResumo();
    }, [carregarResumo]),
  );

  const saldoPositivo = resumo.saldo >= 0;

  return (
    <View style={[styles.container, { backgroundColor: tema.background }]}>
      <StatusBar style={temaAtual === "light" ? "dark" : "light"} />

      <ScrollView
        contentContainerStyle={styles.conteudo}
        keyboardShouldPersistTaps="handled"
      >
        {/* SAUDAÇÃO E NOME */}
        <View
          style={[
            styles.cartao,
            { backgroundColor: tema.surface, marginBottom: 15 },
          ]}
        >
          <Text style={[styles.titulo, { color: tema.text }]}>Meu Dinheiro</Text>

          <TextInput
            style={[
              styles.input,
              {
                marginTop: 14,
                backgroundColor: tema.inputBackground,
                borderColor: tema.border,
                color: tema.text,
              },
            ]}
            placeholder="Digite seu nome"
            placeholderTextColor={tema.subtitle}
            value={nomeUsuario}
            onChangeText={setNomeUsuario}
          />

          <Text style={[styles.boasVindas, { color: tema.text }]}>
            {nomeUsuario.trim()
              ? `Olá, ${nomeUsuario.trim()}!`
              : "Olá! Vamos organizar suas finanças?"}
          </Text>
        </View>

        {/* SALDO ATUAL */}
        <View style={[styles.saldoCartao, { backgroundColor: tema.surface }]}>
          <Text style={[styles.saldoRotulo, { color: tema.subtitle }]}>
            Saldo atual
          </Text>

          {carregando ? (
            <ActivityIndicator color={tema.accent} />
          ) : (
            <Text
              style={[
                styles.saldoValor,
                { color: saldoPositivo ? colors.receita : colors.despesa },
              ]}
            >
              {formatarMoeda(resumo.saldo)}
            </Text>
          )}
        </View>

        {/* RECEITAS x DESPESAS */}
        <View style={styles.resumoLinha}>
          <View
            style={[
              styles.resumoCaixa,
              { backgroundColor: tema.surface, marginRight: 6 },
            ]}
          >
            <Text style={[styles.resumoRotulo, { color: tema.subtitle }]}>
              Receitas
            </Text>
            <Text style={[styles.resumoValor, { color: colors.receita }]}>
              {formatarMoeda(resumo.receitas)}
            </Text>
          </View>

          <View
            style={[
              styles.resumoCaixa,
              { backgroundColor: tema.surface, marginLeft: 6 },
            ]}
          >
            <Text style={[styles.resumoRotulo, { color: tema.subtitle }]}>
              Despesas
            </Text>
            <Text style={[styles.resumoValor, { color: colors.despesa }]}>
              {formatarMoeda(resumo.despesas)}
            </Text>
          </View>
        </View>

        {/* AÇÕES */}
        <View style={{ width: "100%", maxWidth: 430 }}>
          <View style={{ marginBottom: 10 }}>
            <MeuBotao
              titulo="+ Nova transação"
              cor={tema.accent}
              corTexto={tema.accentText}
              onPress={() => navigation.navigate("NovaTransacao")}
            />
          </View>

          <View style={{ marginBottom: 10 }}>
            <MeuBotao
              titulo="Ver histórico"
              cor={tema.neutro}
              corTexto={tema.neutroTexto}
              onPress={() => navigation.navigate("Historico")}
            />
          </View>

          <View style={{ marginBottom: 10 }}>
            <MeuBotao
              titulo="Resumo por categoria"
              cor={tema.neutro}
              corTexto={tema.neutroTexto}
              onPress={() => navigation.navigate("Resumo")}
            />
          </View>

          <MeuBotao
            titulo={`Próximo tema: ${NOMES_TEMAS[proximoTema]}`}
            cor={tema.neutro}
            corTexto={tema.neutroTexto}
            onPress={trocarTema}
          />
        </View>

        {/* RODAPÉ */}
        <Text style={[styles.rodape, { color: tema.subtitle }]}>
          Desenvolvido por Júlio César
        </Text>
      </ScrollView>
    </View>
  );
}
