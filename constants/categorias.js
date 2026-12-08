// CATEGORIAS DISPONÍVEIS POR TIPO DE TRANSAÇÃO

export const CATEGORIAS_RECEITA = [
  "Salário",
  "Freelance",
  "Investimentos",
  "Presente",
  "Outros",
];

export const CATEGORIAS_DESPESA = [
  "Alimentação",
  "Transporte",
  "Moradia",
  "Lazer",
  "Saúde",
  "Educação",
  "Compras",
  "Contas",
  "Outros",
];

// Retorna a lista de categorias de acordo com o tipo escolhido.
export function categoriasPorTipo(tipo) {
  return tipo === "receita" ? CATEGORIAS_RECEITA : CATEGORIAS_DESPESA;
}
