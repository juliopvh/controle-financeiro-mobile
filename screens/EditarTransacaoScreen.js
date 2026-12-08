// EDITAR TRANSAÇÃO
import { useState } from "react";

import { View, Text, ScrollView, Pressable } from "react-native";

import { useSQLiteContext } from "expo-sqlite";

import { colors } from "../colors";
import { styles } from "../styles";

import { useAppContext } from "../contexts/AppContext";

import { atualizarTransacao } from "../services/database";
import { parseValor } from "../services/formato";
import { categoriasPorTipo } from "../constants/categorias";

import CampoTexto from "../components/CampoTexto";
import MeuBotao from "../components/MeuBotao";
import SeletorTipo from "../components/SeletorTipo";

export default function EditarTransacaoScreen({ route, navigation }) {
  // CONECTAR AO BANCO
  const db = useSQLiteContext();

  // TEMA GLOBAL
  const { tema } = useAppContext();

  // RECEBER A TRANSAÇÃO SELECIONADA
  const { transacao } = route.params;

  // ESTADOS DOS CAMPOS
  const [tipo, setTipo] = useState(transacao.tipo);

  const [descricao, setDescricao] = useState(transacao.descricao);

  const [valor, setValor] = useState(String(transacao.valor));

  const [categoria, setCategoria] = useState(transacao.categoria);

  const [mensagem, setMensagem] = useState("");

  const [salvando, setSalvando] = useState(false);

  const categorias = categoriasPorTipo(tipo);

  // ====================================
  // TROCAR TIPO
  // ====================================

  const trocarTipo = (novoTipo) => {
    setTipo(novoTipo);

    const lista = categoriasPorTipo(novoTipo);

    if (!lista.includes(categoria)) {
      setCategoria(lista[0]);
    }
  };

  // ====================================
  // SALVAR ALTERAÇÕES
  // ====================================

  const salvarAlteracoes = async () => {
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

    setSalvando(true);

    try {
      const alteracoes = await atualizarTransacao(db, transacao.id, {
        descricao: descricao.trim(),
        valor: valorNumero,
        tipo,
        categoria,
        data: transacao.data,
      });

      if (alteracoes === 0) {
        setMensagem("Nenhuma transação foi atualizada.");

        return;
      }

      // RETORNAR AO HISTÓRICO
      navigation.goBack();
    } catch (erro) {
      console.error("Erro ao atualizar transação:", erro);

      setMensagem("Não foi possível atualizar a transação.");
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
          Editar Transação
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
              marginBottom: 12,
              textAlign: "center",
              fontWeight: "bold",
            }}
          >
            {mensagem}
          </Text>
        )}

        {/* BOTÃO SALVAR */}
        <MeuBotao
          titulo={salvando ? "Salvando..." : "Salvar alterações"}
          cor={colors.receita}
          onPress={salvarAlteracoes}
          disabled={salvando}
        />

        {/* BOTÃO CANCELAR */}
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
