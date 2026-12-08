// FUNÇÕES DE FORMATAÇÃO (SEM DEPENDÊNCIAS EXTERNAS)

// Formata um número como moeda brasileira: 1234.5 -> "R$ 1.234,50"
export function formatarMoeda(valor) {
  const numero = Number(valor) || 0;

  const negativo = numero < 0;

  const [inteiro, decimal] = Math.abs(numero).toFixed(2).split(".");

  const inteiroFormatado = inteiro.replace(/\B(?=(\d{3})+(?!\d))/g, ".");

  return `${negativo ? "-" : ""}R$ ${inteiroFormatado},${decimal}`;
}

// Formata uma data ISO para DD/MM/AAAA
export function formatarData(iso) {
  if (!iso) {
    return "";
  }

  const data = new Date(iso);

  if (Number.isNaN(data.getTime())) {
    return "";
  }

  const dia = String(data.getDate()).padStart(2, "0");
  const mes = String(data.getMonth() + 1).padStart(2, "0");
  const ano = data.getFullYear();

  return `${dia}/${mes}/${ano}`;
}

// Converte o texto digitado em número.
// Aceita "1234.56" (ponto decimal) e "1.234,56" (padrão brasileiro).
export function parseValor(texto) {
  const limpo = String(texto ?? "").trim();

  if (!limpo) {
    return NaN;
  }

  if (limpo.includes(",")) {
    return Number(limpo.replace(/\./g, "").replace(",", "."));
  }

  return Number(limpo);
}
