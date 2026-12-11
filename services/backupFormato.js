/*
  FORMATO DO BACKUP: Meu Dinheiro

  Le e valida o arquivo .json gerado por "Exportar transacoes". Fica
  separado do expo-document-picker para poder ser testado sem o ambiente
  nativo, e aceita tanto o objeto exportado ({ transacoes: [...] }) quanto
  um array simples de transacoes.
*/

const TIPOS_VALIDOS = new Set(["receita", "despesa"]);

export const ERRO_BACKUP_INVALIDO = "BACKUP_INVALIDO";

function limpar(valor) {
  return typeof valor === "string" ? valor.trim() : "";
}

function dataIso(valor) {
  if (!valor) {
    return "";
  }

  const data = new Date(valor);

  return Number.isNaN(data.getTime()) ? "" : data.toISOString();
}

// Chave para reconhecer um lancamento que ja existe. O id fica de fora
// porque ele muda a cada importacao.
export function chaveTransacao(transacao) {
  const valor = Math.abs(Number(transacao?.valor) || 0).toFixed(2);

  return [
    dataIso(transacao?.data),
    limpar(transacao?.tipo).toLowerCase(),
    valor,
    limpar(transacao?.categoria),
    limpar(transacao?.descricao),
  ].join("|");
}

// Converte um item do backup para o formato aceito por salvarTransacao.
// Retorna null quando o item nao serve (tipo, valor, categoria ou data).
export function normalizarTransacao(item) {
  if (!item || typeof item !== "object") {
    return null;
  }

  const tipo = limpar(item.tipo).toLowerCase();
  const valor = Math.abs(Number(item.valor));
  const categoria = limpar(item.categoria);
  const descricao = limpar(item.descricao);
  const data = item.data ? new Date(item.data) : new Date();

  if (!TIPOS_VALIDOS.has(tipo)) {
    return null;
  }

  if (!Number.isFinite(valor) || valor <= 0) {
    return null;
  }

  if (!categoria) {
    return null;
  }

  if (Number.isNaN(data.getTime())) {
    return null;
  }

  return {
    tipo,
    valor,
    categoria,
    descricao: descricao || categoria,
    data: data.toISOString(),
    anotacao: limpar(item.anotacao) || null,
    ignorado: item.ignorado ? 1 : 0,
  };
}

export function extrairTransacoes(conteudo) {
  const dados = typeof conteudo === "string" ? JSON.parse(conteudo) : conteudo;
  const lista = Array.isArray(dados) ? dados : dados?.transacoes;

  if (!Array.isArray(lista)) {
    throw new Error(ERRO_BACKUP_INVALIDO);
  }

  const transacoes = [];
  let invalidas = 0;

  for (const item of lista) {
    const normalizada = normalizarTransacao(item);

    if (normalizada) {
      transacoes.push(normalizada);
    } else {
      invalidas += 1;
    }
  }

  return { transacoes, invalidas };
}
