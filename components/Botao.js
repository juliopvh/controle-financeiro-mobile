// BOTAO PADRONIZADO
// variante: primario | neutro | suave | texto | perigo
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { ActivityIndicator, Pressable } from "react-native";

import { useAppContext } from "../contexts/AppContext";
import { espaco, raio } from "../theme/tokens";
import Texto from "./Texto";

export default function Botao({
  titulo,
  variante = "primario",
  icone,
  aoPressionar,
  desabilitado = false,
  carregando = false,
  tamanho = "normal",
  cor,
  corTexto,
  style,
  ...rest
}) {
  const { tema } = useAppContext();

  const fundos = {
    primario: tema.accent,
    neutro: tema.surfaceAlt,
    suave: tema.accentSoft,
    texto: "transparent",
    perigo: tema.danger,
  };

  const textos = {
    primario: tema.accentText,
    neutro: tema.text,
    suave: tema.accent,
    texto: tema.accent,
    perigo: tema.dangerText,
  };

  const fundo = cor || fundos[variante];
  const corFinal = corTexto || textos[variante];
  const pequeno = tamanho === "pequeno";
  const inativo = desabilitado || carregando;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: inativo }}
      disabled={inativo}
      onPress={aoPressionar}
      style={({ pressed }) => [
        {
          minHeight: pequeno ? 40 : 50,
          paddingVertical: pequeno ? espaco.sm : espaco.md,
          paddingHorizontal: pequeno ? espaco.md : espaco.lg,
          borderRadius: pequeno ? raio.sm : raio.md,
          borderWidth: variante === "neutro" ? 1 : 0,
          borderColor: tema.border,
          backgroundColor: fundo,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: espaco.sm,
          opacity: inativo ? 0.5 : pressed ? 0.8 : 1,
        },
        style,
      ]}
      {...rest}
    >
      {carregando ? (
        <ActivityIndicator size="small" color={corFinal} />
      ) : (
        icone && (
          <MaterialCommunityIcons name={icone} size={pequeno ? 18 : 20} color={corFinal} />
        )
      )}
      <Texto variante={pequeno ? "legendaForte" : "corpoForte"} style={{ color: corFinal }}>
        {titulo}
      </Texto>
    </Pressable>
  );
}
