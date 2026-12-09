// COMPONENTE: PADRONIZAÇÕES DOS BOTÕES
import {
  Pressable,
  Text
} from "react-native";

export default function MeuBotao({
  titulo,
  cor,
  corTexto = "#FFFFFF",
  onPress,
  disabled = false
}) {

  return (

    <Pressable
      disabled={disabled}
      onPress={onPress}
      style={{
        backgroundColor: cor,
        minHeight: 48,
        padding: 14,
        borderRadius: 12,
        alignItems: "center",
        justifyContent: "center",
        opacity: disabled ? 0.6 : 1,
        width: "100%",
      }}
    >

      <Text
        style={{
          color: corTexto,
          fontWeight: "bold",
          letterSpacing: 0.2,
          textAlign: "center",
        }}
      >
        {titulo}
      </Text>

    </Pressable>

  );

}
