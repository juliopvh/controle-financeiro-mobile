// COMPONENTE: CARD DE UMA TRANSAÇÃO DO HISTÓRICO
import { View, Text, Pressable } from "react-native";

import { colors } from "../colors";
import { formatarMoeda, formatarData } from "../services/formato";

// IMPORTANDO O COMPONENTE REUTILIZÁVEL DE CARTÃO
import MeuCartao from "./MeuCartao";

export default function TransacaoCard({
  transacao,
  aoEditar,
  aoExcluir,
  tema = colors.light,
}) {
  const receita = transacao.tipo === "receita";

  const corValor = receita ? colors.receita : colors.despesa;

  return (
    <MeuCartao tema={tema}>
      {/* DESCRIÇÃO E VALOR */}
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Text
          style={{ fontWeight: "bold", fontSize: 16, color: tema.text, flex: 1 }}
          numberOfLines={1}
        >
          {transacao.descricao}
        </Text>

        <Text
          style={{ fontWeight: "800", fontSize: 16, color: corValor, marginLeft: 8 }}
        >
          {receita ? "+" : "-"} {formatarMoeda(transacao.valor)}
        </Text>
      </View>

      {/* TIPO E CATEGORIA */}
      <Text style={{ color: tema.subtitle, marginTop: 4 }}>
        {transacao.categoria}
      </Text>

      {/* DATA */}
      <Text style={{ color: tema.subtitle, fontSize: 12, marginTop: 6 }}>
        {formatarData(transacao.data)}
      </Text>

      {/* BOTÕES */}
      <View style={{ flexDirection: "row", gap: 8, marginTop: 12 }}>
        <Pressable
          onPress={aoEditar}
          style={{
            minWidth: 72,
            backgroundColor: tema.neutro,
            paddingVertical: 10,
            paddingHorizontal: 14,
            borderRadius: 10,
          }}
        >
          <Text
            style={{
              color: tema.neutroTexto,
              textAlign: "center",
              fontWeight: "600",
            }}
          >
            Editar
          </Text>
        </Pressable>

        <Pressable
          onPress={aoExcluir}
          style={{
            minWidth: 72,
            backgroundColor: colors.danger,
            paddingVertical: 10,
            paddingHorizontal: 14,
            borderRadius: 10,
          }}
        >
          <Text
            style={{ color: "#FFFFFF", textAlign: "center", fontWeight: "600" }}
          >
            Excluir
          </Text>
        </Pressable>
      </View>
    </MeuCartao>
  );
}
