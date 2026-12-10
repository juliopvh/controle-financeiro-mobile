// CATEGORIAS DISPONIVEIS POR TIPO DE TRANSACAO
// Cada categoria tem nome (gravado no banco), icone e cor.
// As cores sao a referencia do tema claro; os temas escuros clareiam via corNoTema.
import { corNoTema } from "../utils/cor";

export const CATEGORIAS_DESPESA = [
  { nome: "Alimentação", icone: "silverware-fork-knife", cor: "#F97316" },
  { nome: "Transporte", icone: "car", cor: "#3B82F6" },
  { nome: "Moradia", icone: "home-variant", cor: "#8B5CF6" },
  { nome: "Lazer", icone: "movie-open", cor: "#EC4899" },
  { nome: "Saúde", icone: "heart-pulse", cor: "#EF4444" },
  { nome: "Educação", icone: "school", cor: "#0EA5E9" },
  { nome: "Compras", icone: "shopping", cor: "#EAB308" },
  { nome: "Contas", icone: "file-document-outline", cor: "#64748B" },
  { nome: "Assinaturas", icone: "card-account-details-outline", cor: "#14B8A6" },
  { nome: "Pets", icone: "paw", cor: "#A16207" },
  { nome: "Viagem", icone: "airplane", cor: "#06B6D4" },
  { nome: "Outros", icone: "dots-horizontal", cor: "#94A3B8" },
];

export const CATEGORIAS_RECEITA = [
  { nome: "Salário", icone: "briefcase", cor: "#16A34A" },
  { nome: "Freelance", icone: "laptop", cor: "#0EA5E9" },
  { nome: "Investimentos", icone: "chart-line", cor: "#8B5CF6" },
  { nome: "Presente", icone: "gift", cor: "#EC4899" },
  { nome: "Reembolso", icone: "cash-refund", cor: "#14B8A6" },
  { nome: "Prêmio", icone: "trophy", cor: "#EAB308" },
  { nome: "Outros", icone: "dots-horizontal", cor: "#94A3B8" },
];

// Retorna a lista de categorias (com icone e cor) conforme o tipo.
export function categoriasPorTipo(tipo) {
  return tipo === "receita" ? CATEGORIAS_RECEITA : CATEGORIAS_DESPESA;
}

// Retorna apenas os nomes (compatibilidade).
export function nomesPorTipo(tipo) {
  return categoriasPorTipo(tipo).map((item) => item.nome);
}

// Informacoes de uma categoria pelo nome, com fallback para dados antigos.
// Quando o tema e informado, a cor e ajustada para o contraste do tema.
export function infoCategoria(nome, tipo = "despesa", tema) {
  const lista = categoriasPorTipo(tipo);
  const encontrada = lista.find((item) => item.nome === nome);

  const base = encontrada || {
    nome: nome || "Sem categoria",
    icone: tipo === "receita" ? "cash-plus" : "help-circle-outline",
    cor: tipo === "receita" ? "#16A34A" : "#94A3B8",
  };

  if (!tema) {
    return base;
  }

  return { ...base, cor: corNoTema(base.cor, tema) };
}

// Todas as categorias de um tipo, incluindo uma categoria antiga que nao
// exista mais na lista (para nao perder o registro ao editar).
export function categoriasParaEdicao(tipo, categoriaAtual, tema) {
  const lista = [...categoriasPorTipo(tipo)];

  if (categoriaAtual && !lista.some((item) => item.nome === categoriaAtual)) {
    lista.push(infoCategoria(categoriaAtual, tipo));
  }

  if (!tema) {
    return lista;
  }

  return lista.map((item) => ({ ...item, cor: corNoTema(item.cor, tema) }));
}
