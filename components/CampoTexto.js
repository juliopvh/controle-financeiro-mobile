// CAMPO DE TEXTO PADRONIZADO
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { TextInput, View } from "react-native";

import { useAppContext } from "../contexts/AppContext";
import { espaco, fonte, raio } from "../theme/tokens";
import Texto from "./Texto";

export default function CampoTexto({
  titulo,
  valor,
  aoAlterar,
  placeholder,
  icone,
  direita,
  multiline = false,
  style,
  ...rest
}) {
  const { tema } = useAppContext();

  return (
    <View style={[{ marginBottom: espaco.lg }, style]}>
      {!!titulo && (
        <Texto variante="micro" cor="subtitle" style={{ marginBottom: espaco.xs + 2 }}>
          {titulo.toUpperCase()}
        </Texto>
      )}

      <View
        style={{
          flexDirection: "row",
          alignItems: multiline ? "flex-start" : "center",
          gap: espaco.sm,
          backgroundColor: tema.inputBackground,
          borderWidth: 1,
          borderColor: tema.border,
          borderRadius: raio.md,
          paddingHorizontal: espaco.md,
          minHeight: 50,
          paddingVertical: multiline ? espaco.md : 0,
        }}
      >
        {icone && (
          <MaterialCommunityIcons name={icone} size={20} color={tema.textMuted} />
        )}

        <TextInput
          value={valor}
          onChangeText={aoAlterar}
          placeholder={placeholder}
          placeholderTextColor={tema.textMuted}
          multiline={multiline}
          accessibilityLabel={titulo || placeholder}
          style={{
            flex: 1,
            color: tema.text,
            fontFamily: fonte.regular,
            fontSize: 15,
            paddingVertical: espaco.md,
            textAlignVertical: multiline ? "top" : "center",
            minHeight: multiline ? 72 : undefined,
          }}
          {...rest}
        />

        {direita}
      </View>
    </View>
  );
}
