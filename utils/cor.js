// UTILITARIOS DE COR

// Le um hex (#RGB ou #RRGGBB) e devolve os tres canais.
function paraCanais(cor) {
  if (!cor || typeof cor !== "string" || !cor.startsWith("#")) {
    return null;
  }

  let hex = cor.slice(1);

  if (hex.length === 3) {
    hex = hex
      .split("")
      .map((caractere) => caractere + caractere)
      .join("");
  }

  const numero = parseInt(hex, 16);

  if (Number.isNaN(numero)) {
    return null;
  }

  return [(numero >> 16) & 255, (numero >> 8) & 255, numero & 255];
}

function paraHex(canais) {
  return `#${canais
    .map((canal) =>
      Math.max(0, Math.min(255, Math.round(canal)))
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;
}

// Converte "#RRGGBB" em "rgba(r,g,b,a)".
// Aceita tambem cores ja em rgb/rgba (devolve como esta).
export function comAlfa(cor, alfa = 1) {
  if (!cor || typeof cor !== "string") {
    return `rgba(148, 163, 184, ${alfa})`;
  }

  if (!cor.startsWith("#")) {
    return cor;
  }

  let hex = cor.slice(1);

  if (hex.length === 3) {
    hex = hex
      .split("")
      .map((caractere) => caractere + caractere)
      .join("");
  }

  const numero = parseInt(hex, 16);

  if (Number.isNaN(numero)) {
    return `rgba(148, 163, 184, ${alfa})`;
  }

  const r = (numero >> 16) & 255;
  const g = (numero >> 8) & 255;
  const b = numero & 255;

  return `rgba(${r}, ${g}, ${b}, ${alfa})`;
}

// Retorna preto ou branco conforme o contraste com a cor de fundo.
export function corDoTexto(cor) {
  if (!cor || typeof cor !== "string" || !cor.startsWith("#")) {
    return "#FFFFFF";
  }

  let hex = cor.slice(1);

  if (hex.length === 3) {
    hex = hex
      .split("")
      .map((caractere) => caractere + caractere)
      .join("");
  }

  const numero = parseInt(hex, 16);

  if (Number.isNaN(numero)) {
    return "#FFFFFF";
  }

  const r = (numero >> 16) & 255;
  const g = (numero >> 8) & 255;
  const b = numero & 255;

  const luminancia = r * 0.299 + g * 0.587 + b * 0.114;

  return luminancia > 165 ? "#111111" : "#FFFFFF";
}

// Mistura duas cores hex. peso 0 -> corA, peso 1 -> corB.
export function misturar(corA, corB, peso = 0.5) {
  const a = paraCanais(corA);
  const b = paraCanais(corB);

  if (!a || !b) {
    return corA;
  }

  const canais = a.map((canal, indice) =>
    Math.round(canal + (b[indice] - canal) * peso),
  );

  return paraHex(canais);
}

// Deixa uma cor fixa (categorias, por exemplo) confortavel no tema atual.
// Temas escuros precisam de tons mais claros; o terminal puxa tudo para o verde.
export function corNoTema(cor, tema) {
  if (!tema || !tema.escuro || !cor || !cor.startsWith("#")) {
    return cor;
  }

  const clara = ajustarLuminosidade(cor, 0.18);

  if (tema.nome === "terminal") {
    return misturar(clara, tema.accent, 0.4);
  }

  return clara;
}

// Clareia (valor > 0) ou escurece (valor < 0) uma cor hex.
export function ajustarLuminosidade(cor, valor = 0) {
  if (!cor || !cor.startsWith("#")) {
    return cor;
  }

  let hex = cor.slice(1);

  if (hex.length === 3) {
    hex = hex
      .split("")
      .map((caractere) => caractere + caractere)
      .join("");
  }

  const numero = parseInt(hex, 16);

  if (Number.isNaN(numero)) {
    return cor;
  }

  const canais = [(numero >> 16) & 255, (numero >> 8) & 255, numero & 255].map(
    (canal) => {
      const alvo = valor >= 0 ? 255 : 0;
      const novo = Math.round(canal + (alvo - canal) * Math.abs(valor));

      return Math.max(0, Math.min(255, novo));
    },
  );

  return `#${canais
    .map((canal) => canal.toString(16).padStart(2, "0"))
    .join("")}`;
}
