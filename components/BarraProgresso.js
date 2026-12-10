// BARRA DE PROGRESSO
import { View } from "react-native";

import { useAppContext } from "../contexts/AppContext";

export default function BarraProgresso({
  progresso = 0,
  cor,
  fundo,
  altura = 8,
  style,
}) {
  const { tema } = useAppContext();

  const valor = Math.max(0, Math.min(1, Number(progresso) || 0));

  return (
    <View
      style={[
        {
          height: altura,
          borderRadius: altura / 2,
          backgroundColor: fundo || tema.progressTrack,
          overflow: "hidden",
        },
        style,
      ]}
    >
      <View
        style={{
          width: `${valor * 100}%`,
          height: "100%",
          borderRadius: altura / 2,
          backgroundColor: cor || tema.accent,
        }}
      />
    </View>
  );
}
