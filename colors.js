// PALETA HARMONIZADA
// Cada cor tem um único significado no app:
// - primary   → marca (elementos fixos fora dos temas)
// - success   → confirmação e conclusão
// - danger    → ações destrutivas
// - warning   → avisos (tom escuro, legível como texto)
// - secondary → neutro global (fallback)
//
// Cada tema define também:
// - accent      → cor de destaque do tema (botão principal + barra de progresso)
// - accentText  → cor do texto sobre o accent
// - neutro      → cor dos botões neutros (Diminuir, Zerar, Tema, Editar...)
// - neutroTexto → cor do texto sobre os botões neutros
export const colors = {
  // CORES PRINCIPAIS (globais)
  primary: "#EA580C",
  success: "#15803D",
  danger: "#DC2626",
  warning: "#B45309",
  purple: "#820AD1", // Roxo Nubank
  secondary: "#475569",

  // CORES SEMÂNTICAS DO CONTROLE FINANCEIRO
  receita: "#16A34A",
  despesa: "#DC2626",

  // TEMA CLARO (branco puro, tons neutros)
  light: {
    background: "#FAFAFA",
    surface: "#FFFFFF",
    text: "#18181B",
    subtitle: "#71717A",
    inputBackground: "#F5F5F5",
    border: "#E4E4E7",
    visor: "#FFF7ED",
    number: "#9A3412",
    progressTrack: "#E4E4E7",
    accent: "#EA580C",
    accentText: "#FFFFFF",
    neutro: "#3F3F46",
    neutroTexto: "#FFFFFF",
  },

  // TEMA ESCURO (preto profundo, tons neutros)
  dark: {
    background: "#0A0A0A",
    surface: "#171717",
    text: "#FAFAFA",
    subtitle: "#A1A1AA",
    inputBackground: "#0D0D0D",
    border: "#2E2E33",
    visor: "#232328",
    number: "#FFFFFF",
    progressTrack: "#2E2E33",
    accent: "#EA580C",
    accentText: "#FFFFFF",
    neutro: "#3A3A40",
    neutroTexto: "#FFFFFF",
  },

  // TEMA ROXO (estilo Nubank)
  purpleTheme: {
    background: "#12081F",
    surface: "#1D0F33",
    text: "#F5F3FF",
    subtitle: "#C4B5FD",
    inputBackground: "#160A28",
    border: "#820AD1",
    visor: "#2A1454",
    number: "#FFFFFF",
    progressTrack: "#3A2166",
    accent: "#820AD1",
    accentText: "#FFFFFF",
    neutro: "#35205E",
    neutroTexto: "#FFFFFF",
  },

  // TEMA TERMINAL (verde neon)
  terminal: {
    background: "#060A06",
    surface: "#0C140C",
    text: "#00FF41",
    subtitle: "#1FA34A",
    inputBackground: "#081208",
    border: "#1C4A28",
    visor: "#0D1F10",
    number: "#00FF41",
    progressTrack: "#12301B",
    accent: "#00FF41",
    accentText: "#04150A",
    neutro: "#133020",
    neutroTexto: "#00FF41",
  },
};
