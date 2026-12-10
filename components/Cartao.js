// CARTAO / SUPERFICIE
import { Pressable, View } from "react-native";

import { useAppContext } from "../contexts/AppContext";
import { espaco, raio } from "../theme/tokens";

export default function Cartao({
  children,
  style,
  nivel = "surface",
  semBorda = false,
  aoPressionar,
  ...rest
}) {
  const { tema } = useAppContext();

  const base = {
    backgroundColor: nivel === "alt" ? tema.surfaceAlt : tema.surface,
    borderRadius: raio.lg,
    borderWidth: semBorda ? 0 : 1,
    borderColor: tema.border,
    padding: espaco.lg,
  };

  if (aoPressionar) {
    return (
      <Pressable
        onPress={aoPressionar}
        style={({ pressed }) => [base, { opacity: pressed ? 0.75 : 1 }, style]}
        {...rest}
      >
        {children}
      </Pressable>
    );
  }

  return (
    <View style={[base, style]} {...rest}>
      {children}
    </View>
  );
}
