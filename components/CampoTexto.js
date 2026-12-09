// COMPONENTE CAMPO TEXTO PADRONIZADO
import {
  View,
  Text,
  TextInput
} from "react-native";

import { colors } from "../colors";

export default function CampoTexto({
  titulo,
  valor,
  aoAlterar,
  placeholder,
  tema = colors.light,
  keyboardType,
  ...rest
}) {

  return (

    <View style={{ marginBottom: 16, width: "100%" }}>

      <Text style={{ fontWeight: "bold", marginBottom: 6, color: tema.text }}>
        {titulo}
      </Text>

      <TextInput
        value={valor}
        onChangeText={aoAlterar}
        placeholder={placeholder}
        placeholderTextColor={tema.subtitle}
        keyboardType={keyboardType}
        {...rest}
        style={{
          borderWidth: 1,
          borderColor: tema.border,
          backgroundColor: tema.inputBackground,
          borderRadius: 12,
          padding: 13,
          color: tema.text,
          fontSize: 16,
          minHeight: 48,
        }}
      />

    </View>

  );

}
