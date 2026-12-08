// COMPONENTE MEU CARTÃO PARA AGRUPAR DE FORMA PADRONIZADA
import { View } from "react-native";

import { colors } from "../colors";

export default function MeuCartao({ children, tema = colors.light }) {

  return (

    <View
      style={{
        backgroundColor: tema.surface,
        borderWidth: 1,
        borderColor: tema.border,
        padding: 20,
        borderRadius: 20,
        marginBottom: 15,
        elevation: 3,
        shadowColor: "#0F172A",
        shadowOpacity: 0.1,
        shadowRadius: 16,
        shadowOffset: { width: 0, height: 6 },
      }}
    >

      {children}

    </View>

  );

}
