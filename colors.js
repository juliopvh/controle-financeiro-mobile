// PALETA E TEMAS DO APP
//
// Cada tema define as mesmas chaves, para que qualquer componente possa
// consumir `tema.<chave>` sem saber qual tema esta ativo.
//
// Os neutros de cada tema carregam um leve tom da cor de marca, para que
// fundo, cartoes e bordas conversem entre si (e com o cabecalho).
//
// Chaves principais:
// - background / surface / surfaceAlt  -> planos de fundo
// - text / subtitle / textMuted        -> tipografia
// - accent / accentText / accentSoft   -> cor de marca e versao suave
// - receita / despesa (+ versoes suaves)
// - danger / dangerText                -> acoes destrutivas
// - border / inputBackground / progressTrack
// - neutro / neutroTexto               -> botoes secundarios
// - overlay                            -> fundo de modais
export const colors = {
  // CORES GLOBAIS (nao variam com o tema)
  primary: "#EA580C",
  success: "#15803D",
  danger: "#DC2626",
  warning: "#B45309",
  purple: "#820AD1",
  secondary: "#475569",
  info: "#0EA5E9",

  // CORES SEMANTICAS DO CONTROLE FINANCEIRO
  receita: "#15803D",
  despesa: "#DC2626",

  // TEMA CLARO (neutros quentes, combinando com o laranja da marca)
  light: {
    escuro: false,
    background: "#FBF7F4",
    surface: "#FFFFFF",
    surfaceAlt: "#F5EEE8",
    text: "#1D1815",
    subtitle: "#7C6F66",
    textMuted: "#A99C92",
    inputBackground: "#F5EEE8",
    border: "#EEE2D8",
    progressTrack: "#EEE2D8",
    accent: "#EA580C",
    accentText: "#FFFFFF",
    accentSoft: "#FCEBDF",
    receita: "#15803D",
    despesa: "#DC2626",
    receitaSuave: "#E7F6EC",
    despesaSuave: "#FCEBE9",
    warningSuave: "#FBF0D9",
    warning: "#B45309",
    danger: "#DC2626",
    dangerText: "#FFFFFF",
    neutro: "#3B3531",
    neutroTexto: "#FFFFFF",
    overlay: "rgba(28, 20, 15, 0.45)",
    sombra: "#3A1B08",
  },

  // TEMA ESCURO (carvao quente)
  dark: {
    escuro: true,
    background: "#0B0908",
    surface: "#151110",
    surfaceAlt: "#201A17",
    text: "#FAF5F1",
    subtitle: "#B7A9A0",
    textMuted: "#8B7D74",
    inputBackground: "#1A1512",
    border: "#2C2521",
    progressTrack: "#2C2521",
    accent: "#F97316",
    accentText: "#1A0E05",
    accentSoft: "#2A1910",
    receita: "#4ADE80",
    despesa: "#F87171",
    receitaSuave: "#10241A",
    despesaSuave: "#2C1513",
    warningSuave: "#2A2110",
    warning: "#FBBF24",
    danger: "#F87171",
    dangerText: "#2A0A0A",
    neutro: "#2B2725",
    neutroTexto: "#FAF5F1",
    overlay: "rgba(0, 0, 0, 0.65)",
    sombra: "#000000",
  },

  // TEMA ROXO (estilo fintech, neutros violeta)
  purpleTheme: {
    escuro: true,
    background: "#0F0720",
    surface: "#1A0E2E",
    surfaceAlt: "#241340",
    text: "#F6F2FF",
    subtitle: "#C6B6EE",
    textMuted: "#8D7BB6",
    inputBackground: "#160A29",
    border: "#322054",
    progressTrack: "#322054",
    accent: "#A855F7",
    accentText: "#180528",
    accentSoft: "#291550",
    receita: "#4ADE80",
    despesa: "#FB7185",
    receitaSuave: "#12251C",
    despesaSuave: "#2C1220",
    warningSuave: "#2A2110",
    warning: "#FBBF24",
    danger: "#FB7185",
    dangerText: "#2A0713",
    neutro: "#32205C",
    neutroTexto: "#F6F2FF",
    overlay: "rgba(6, 2, 14, 0.62)",
    sombra: "#000000",
  },

  // TEMA TERMINAL (verde neon) - experimental
  terminal: {
    escuro: true,
    background: "#050805",
    surface: "#0B120C",
    surfaceAlt: "#101C11",
    text: "#00FF41",
    subtitle: "#3FB869",
    textMuted: "#2B7A48",
    inputBackground: "#081208",
    border: "#1B4426",
    progressTrack: "#173A22",
    accent: "#00FF41",
    accentText: "#04150A",
    accentSoft: "#0C2011",
    receita: "#00FF41",
    despesa: "#FF6B6B",
    receitaSuave: "#0A1F10",
    despesaSuave: "#241010",
    warningSuave: "#1F1B08",
    warning: "#FFD400",
    danger: "#FF6B6B",
    dangerText: "#2A0808",
    neutro: "#123322",
    neutroTexto: "#00FF41",
    overlay: "rgba(0, 0, 0, 0.72)",
    sombra: "#000000",
  },
};

// Nome amigavel de cada tema (usado em Ajustes)
export const NOMES_TEMAS = {
  sistema: "Automático",
  light: "Claro",
  dark: "Escuro",
  purpleTheme: "Roxo",
  terminal: "Terminal",
};

// Ordem de exibicao em Ajustes
export const LISTA_TEMAS = ["sistema", "light", "dark", "purpleTheme", "terminal"];
