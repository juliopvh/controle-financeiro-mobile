/*
  BANCO DE DADOS: Meu Dinheiro (Controle Financeiro)

  Tecnologia: SQLite

  Responsabilidades:
  1. Inicializar o banco e criar a tabela.
  2. Cadastrar transações (receitas e despesas).
  3. Consultar transações (com filtro por tipo e busca).
  4. Atualizar transações.
  5. Excluir uma ou todas as transações.
  6. Somar receitas x despesas e agrupar por categoria.
*/

// ========================================
// 1. INICIALIZAR O BANCO
// ========================================

export async function initializeDatabase(db) {
  console.log("Iniciando banco de dados...");

  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS transacoes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      descricao TEXT NOT NULL,
      valor REAL NOT NULL,
      tipo TEXT NOT NULL,
      categoria TEXT NOT NULL,
      data TEXT NOT NULL
    );
  `);

  console.log("Tabela transacoes criada ou já existente!");
}

// ========================================
// 2. CADASTRAR TRANSAÇÃO
// ========================================

export async function salvarTransacao(db, transacao) {
  const resultado = await db.runAsync(
    `INSERT INTO transacoes
      (descricao, valor, tipo, categoria, data)
      VALUES (?, ?, ?, ?, ?)`,

    transacao.descricao,
    transacao.valor,
    transacao.tipo,
    transacao.categoria,
    transacao.data,
  );

  console.log("Transação cadastrada:", resultado.lastInsertRowId);

  return resultado.lastInsertRowId;
}

// ========================================
// 3. CONSULTAR TRANSAÇÕES
// ========================================

export async function listarTransacoes(
  db,
  { tipo = "todas", busca = "" } = {},
) {
  let sql = "SELECT * FROM transacoes";

  const condicoes = [];
  const parametros = [];

  // Filtro por tipo (receita x despesa)
  if (tipo === "receita" || tipo === "despesa") {
    condicoes.push("tipo = ?");
    parametros.push(tipo);
  }

  // Busca por descrição ou categoria
  const termo = busca.trim();

  if (termo) {
    condicoes.push("(descricao LIKE ? OR categoria LIKE ?)");
    parametros.push(`%${termo}%`, `%${termo}%`);
  }

  if (condicoes.length > 0) {
    sql += ` WHERE ${condicoes.join(" AND ")}`;
  }

  sql += " ORDER BY data DESC, id DESC";

  return db.getAllAsync(sql, ...parametros);
}

export async function obterTransacao(db, id) {
  return db.getFirstAsync("SELECT * FROM transacoes WHERE id = ?", id);
}

// ========================================
// 4. ATUALIZAR TRANSAÇÃO
// ========================================

export async function atualizarTransacao(db, id, transacao) {
  const resultado = await db.runAsync(
    `UPDATE transacoes
        SET descricao = ?,
            valor = ?,
            tipo = ?,
            categoria = ?,
            data = ?
      WHERE id = ?`,

    transacao.descricao,
    transacao.valor,
    transacao.tipo,
    transacao.categoria,
    transacao.data,
    id,
  );

  return resultado.changes;
}

// ========================================
// 5. EXCLUIR UMA TRANSAÇÃO
// ========================================

export async function excluirTransacao(db, id) {
  const resultado = await db.runAsync(
    `DELETE FROM transacoes WHERE id = ?`,
    id,
  );

  return resultado.changes;
}

// ========================================
// 6. LIMPAR TODO O HISTÓRICO
// ========================================

export async function limparTransacoes(db) {
  const resultado = await db.runAsync(`DELETE FROM transacoes`);

  return resultado.changes;
}

// ========================================
// 7. RESUMO GERAL (saldo, receitas, despesas)
// ========================================

export async function obterResumo(db) {
  const linhas = await db.getAllAsync(
    `SELECT tipo, COALESCE(SUM(valor), 0) AS total
       FROM transacoes
      GROUP BY tipo`,
  );

  let receitas = 0;
  let despesas = 0;

  for (const linha of linhas) {
    if (linha.tipo === "receita") {
      receitas = linha.total;
    } else if (linha.tipo === "despesa") {
      despesas = linha.total;
    }
  }

  return { receitas, despesas, saldo: receitas - despesas };
}

// ========================================
// 8. RESUMO POR CATEGORIA
// ========================================

export async function resumoPorCategoria(db, tipo) {
  return db.getAllAsync(
    `SELECT categoria, COALESCE(SUM(valor), 0) AS total
       FROM transacoes
      WHERE tipo = ?
      GROUP BY categoria
      ORDER BY total DESC`,
    tipo,
  );
}
