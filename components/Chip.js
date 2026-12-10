// CHIP SELECIONAVEL (filtros, categorias, tipos)
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Pressable } from "react-native";

import { useAppContext } from "../contexts/AppContext";
import { ajustarLuminosidade, comAlfa, corDoTexto } from "../utils/cor";
import { espaco, raio } from "../theme/tokens";
import Texto from "./Texto";

export default function Chip({
  rotulo,
  ativo = false,
  aoPressionar,
  icone,
  cor,
  style,
  ...rest
}) {
  const { tema } = useAppContext();

  const corBase = cor || tema.accent;

  const alfaFundo = tema.escuro ? 0.18 : 0.12;
  const alfaBorda = tema.escuro ? 0.45 : 0.35;

  const fundo = ativo ? corBase : cor ? comAlfa(cor, alfaFundo) : tema.surfaceAlt;
  const corTexto = ativo
    ? cor
      ? corDoTexto(corBase)
      : tema.accentText
    : cor
      ? ajustarLuminosidade(cor, tema.escuro ? 0.1 : -0.28)
      : tema.text;
  const corBorda = ativo ? corBase : cor ? comAlfa(cor, alfaBorda) : tema.border;

  return (
    <Pressable
      accessibilityRole="button"
      aria-pressed={ativo}
      accessibilityState={{ selected: ativo }}
      onPress={aoPressionar}
      style={({ pressed }) => [
        {
          flexDirection: "row",
          alignItems: "center",
          gap: 6,
          paddingVertical: espaco.sm,
          paddingHorizontal: espaco.md,
          borderRadius: raio.pill,
          borderWidth: 1,
          borderColor: corBorda,
          backgroundColor: fundo,
          opacity: pressed ? 0.75 : 1,
        },
        style,
      ]}
      {...rest}
    >
      {icone && <MaterialCommunityIcons name={icone} size={16} color={corTexto} />}
      <Texto variante="legendaForte" style={{ color: corTexto }}>
        {rotulo}
      </Texto>
    </Pressable>
  );
}
