// NOVA TRANSAÇÃO - CADASTRO DE RECEITA OU DESPESA
import { useState } from "react";

import { View, Text, ScrollView, Pressable } from "react-native";

import { useSQLiteContext } from "expo-sqlite";

import { colors } from "../colors";
import { styles } from "../styles";

import { useAppContext } from "../contexts/AppContext";

import { salvarTransacao } from "../services/database";
import { parseValor } from "../services/formato";
import { categoriasPorTipo } from "../constants/categorias";

import CampoTexto from "../components/CampoTexto";
import MeuBotao from "../components/MeuBotao";
import SeletorTipo from "../components/SeletorTipo";

export default function NovaTransacaoScreen({ navigation }) {
  const db = useSQLiteContext();

  const { tema } = useAppContext();

  // ESTADOS DOS CAMPOS
  const [tipo, setTipo] = useState("despesa");

  const [descricao, setDescricao] = useState("");

  const [valor, setValor] = useState("");

  const [categoria, setCategoria] = useState(categoriasPorTipo("despesa")[0]);

  const [mensagem, setMensagem] = useState("");

  const [salvando, setSalvando] = useState(false);

  const categorias = categoriasPorTipo(tipo);

  // ====================================
  // TROCAR TIPO (receita <-> despesa)
  // ====================================

  const trocarTipo = (novoTipo) => {
    setTipo(novoTipo);

    setCategoria(categoriasPorTipo(novoTipo)[0]);
  };

  // ====================================
  // SALVAR TRANSAÇÃO
  // ====================================

  const salvar = async () => {
    setMensagem("");

    // VALIDAR DESCRIÇÃO
    if (!descricao.trim()) {
      setMensagem("Informe uma descrição.");

      return;
    }

    // VALIDAR VALOR
    const valorNumero = parseValor(valor);

    if (!Number.isFinite(valorNumero) || valorNumero <= 0) {
      setMensagem("Informe um valor maior que zero.");
      return;
    }

    // VALIDAR CATEGORIA
    if (!categoria) {
      setMensagem("Escolha uma categoria.");

      return;
    }

    setSalvando(true);

    try {
      await salvarTransacao(db, {
        descricao: descricao.trim(),
        valor: valorNumero,
        tipo,
        categoria,
        data: new Date().toISOString(),
      });

      // VOLTAR PARA O DASHBOARD (que recarrega o saldo)
      navigation.goBack();
    } catch (erro) {
      console.error("Erro ao salvar transação:", erro);

      setMensagem("Não foi possível salvar a transação.");
    } finally {
      setSalvando(false);
    }
  };

  // ====================================
  // INTERFACE
  // ====================================

  return (
    <ScrollView
      contentContainerStyle={{
        flexGrow: 1,
        padding: 20,
        justifyContent: "center",
        backgroundColor: tema.background,
      }}
      keyboardShouldPersistTaps="handled"
    >
      <View
        style={[
          styles.cartao,
          {
            backgroundColor: tema.surface,
            maxWidth: 450,
            alignSelf: "center",
          },
        ]}
      >
        <Text style={[styles.titulo, { color: tema.text, marginBottom: 20 }]}>
          Nova Transação
        </Text>

        {/* RECEITA OU DESPESA */}
        <SeletorTipo tipo={tipo} aoAlterar={trocarTipo} tema={tema} />

        {/* DESCRIÇÃO */}
        <CampoTexto
          titulo="Descrição"
          valor={descricao}
          aoAlterar={setDescricao}
          placeholder="Ex.: Mercado, Salário..."
          tema={tema}
        />

        {/* VALOR */}
        <CampoTexto
          titulo="Valor (R$)"
          valor={valor}
          aoAlterar={setValor}
          placeholder="0,00"
          keyboardType="decimal-pad"
          tema={tema}
        />

        {/* CATEGORIA */}
        <Text style={{ fontWeight: "bold", marginBottom: 6, color: tema.text }}>
          Categoria
        </Text>

        <View style={styles.chipsLinha}>
          {categorias.map((item) => {
            const ativo = item === categoria;

            const cor = tipo === "receita" ? colors.receita : colors.despesa;

            return (
              <Pressable
                key={item}
                onPress={() => setCategoria(item)}
                style={[
                  styles.chip,
                  {
                    borderColor: tema.border,
                    backgroundColor: ativo ? cor : tema.inputBackground,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.chipTexto,
                    { color: ativo ? "#FFFFFF" : tema.text },
                  ]}
                >
                  {item}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* MENSAGEM DE VALIDAÇÃO */}
        {mensagem !== "" && (
          <Text
            style={{
              color: colors.danger,
              textAlign: "center",
              marginBottom: 12,
              fontWeight: "bold",
            }}
          >
            {mensagem}
          </Text>
        )}

        {/* SALVAR */}
        <MeuBotao
          titulo={salvando ? "Salvando..." : "Salvar transação"}
          cor={colors.receita}
          onPress={salvar}
          disabled={salvando}
        />

        {/* CANCELAR */}
        <View style={{ marginTop: 10 }}>
          <MeuBotao
            titulo="Cancelar"
            cor={tema.neutro}
            corTexto={tema.neutroTexto}
            onPress={() => navigation.goBack()}
          />
        </View>
      </View>
    </ScrollView>
  );
}
