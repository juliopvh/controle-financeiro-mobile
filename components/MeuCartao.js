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
        padding: 16,
        borderRadius: 16,
        marginBottom: 10,
        maxWidth: 640,
        width: "100%",
        alignSelf: "center",
      }}
    >

      {children}

    </View>

  );

}
