// COMPONENTE: ALTERNA ENTRE RECEITA E DESPESA
import { View, Pressable, Text } from "react-native";

import { colors } from "../colors";

export default function SeletorTipo({ tipo, aoAlterar, tema = colors.light }) {
  const opcoes = [
    { valor: "receita", rotulo: "Receita", cor: colors.receita },
    { valor: "despesa", rotulo: "Despesa", cor: colors.despesa },
  ];

  return (
    <View style={{ flexDirection: "row", gap: 8, marginBottom: 18 }}>
      {opcoes.map((opcao) => {
        const ativo = tipo === opcao.valor;

        return (
          <Pressable
            key={opcao.valor}
            onPress={() => aoAlterar(opcao.valor)}
            style={{
              flex: 1,
              minHeight: 46,
              justifyContent: "center",
              paddingVertical: 12,
              borderRadius: 12,
              alignItems: "center",
              backgroundColor: ativo ? opcao.cor : tema.neutro,
            }}
          >
            <Text
              style={{
                color: ativo ? "#FFFFFF" : tema.neutroTexto,
                fontWeight: "700",
              }}
            >
              {opcao.rotulo}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
