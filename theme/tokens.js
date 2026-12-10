// TOKENS DE DESIGN
// Tipografia, espacamento, raios e elevacao usados por todos os componentes.

export const fonte = {
  light: "Inter_300Light",
  regular: "Inter_400Regular",
  medium: "Inter_500Medium",
  semibold: "Inter_600SemiBold",
  bold: "Inter_700Bold",
  extra: "Inter_800ExtraBold",
};

// Escala tipografica
export const tipo = {
  display: { fontFamily: fonte.extra, fontSize: 34, letterSpacing: -1 },
  titulo: { fontFamily: fonte.bold, fontSize: 21, letterSpacing: -0.3 },
  secao: { fontFamily: fonte.semibold, fontSize: 16, letterSpacing: -0.1 },
  corpo: { fontFamily: fonte.regular, fontSize: 15 },
  corpoForte: { fontFamily: fonte.semibold, fontSize: 15 },
  legenda: { fontFamily: fonte.regular, fontSize: 13 },
  legendaForte: { fontFamily: fonte.semibold, fontSize: 13 },
  micro: { fontFamily: fonte.semibold, fontSize: 11, letterSpacing: 0.4 },
};

// Espacamento (multiplos de 4)
export const espaco = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

// Raios de borda
export const raio = {
  sm: 10,
  md: 14,
  lg: 18,
  xl: 24,
  pill: 999,
};

// Sombra suave, compativel com iOS/Android/web
export function sombra(cor = "#000000", intensidade = 0.06) {
  return {
    shadowColor: cor,
    shadowOpacity: intensidade,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  };
}

// Numeros monetarios alinhados em colunas
export const numerosTabulados = { fontVariant: ["tabular-nums"] };
