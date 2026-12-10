/*
  BANCO DE DADOS: Meu Dinheiro (Controle Financeiro)

  Tecnologia: SQLite

  Responsabilidades:
  1. Inicializar o banco e aplicar migracoes aditivas.
  2. Cadastrar transacoes (com anotacao e opcao de ignorar).
  3. Consultar transacoes com filtros de tipo, categoria, busca e periodo.
  4. Atualizar, excluir e limpar.
  5. Resumos por periodo (mes), por categoria e evolucao mensal.

  Observacao sobre datas:
  - `data` guarda o instante em ISO (ex.: 2026-07-10T12:00:00.000Z).
  - `mes` guarda a chave local "AAAA-MM", calculada no app, para que as
    agregacoes mensais nao dependam do fuso horario.
*/

// ========================================
// 1. INICIALIZAR O BANCO E MIGRAR
// ========================================

export async function initializeDatabase(db) {
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS transacoes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      descricao TEXT NOT NULL,
      valor REAL NOT NULL,
      tipo TEXT NOT NULL,
      categoria TEXT NOT NULL,
      data TEXT NOT NULL,
      mes TEXT,
      anotacao TEXT,
      ignorado INTEGER NOT NULL DEFAULT 0
    );
  `);

  // MIGRACOES ADITIVAS: bancos criados por versoes antigas do app
  const colunas = await db.getAllAsync("PRAGMA table_info(transacoes)");
  const nomes = new Set(colunas.map((coluna) => coluna.name));

  if (!nomes.has("anotacao")) {
    await db.execAsync("ALTER TABLE transacoes ADD COLUMN anotacao TEXT");
  }

  if (!nomes.has("ignorado")) {
    await db.execAsync(
      "ALTER TABLE transacoes ADD COLUMN ignorado INTEGER NOT NULL DEFAULT 0",
    );
  }

  if (!nomes.has("mes")) {
    await db.execAsync("ALTER TABLE transacoes ADD COLUMN mes TEXT");
  }

  // Preenche a chave do mes em registros antigos (sempre no fuso local)
  await db.execAsync(`
    UPDATE transacoes
       SET mes = strftime('%Y-%m', data, 'localtime')
     WHERE mes IS NULL OR mes = '';
  `);

  await db.execAsync(`
    CREATE INDEX IF NOT EXISTS idx_transacoes_data ON transacoes(data);
    CREATE INDEX IF NOT EXISTS idx_transacoes_mes ON transacoes(mes);
  `);
}

// Chave local "AAAA-MM" de uma data
function chaveMes(data) {
  const d = data ? new Date(data) : new Date();
  const mes = String(d.getMonth() + 1).padStart(2, "0");

  return `${d.getFullYear()}-${mes}`;
}

// ========================================
// 2. CADASTRAR TRANSACAO
// ========================================

export async function salvarTransacao(db, transacao) {
  const data = transacao.data || new Date().toISOString();

  const resultado = await db.runAsync(
    `INSERT INTO transacoes
      (descricao, valor, tipo, categoria, data, mes, anotacao, ignorado)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    transacao.descricao,
    Math.abs(Number(transacao.valor) || 0),
    transacao.tipo,
    transacao.categoria,
    data,
    chaveMes(data),
    transacao.anotacao?.trim() || null,
    transacao.ignorado ? 1 : 0,
  );

  return resultado.lastInsertRowId;
}

// ========================================
// 3. CONSULTAR TRANSACOES
// ========================================

export async function listarTransacoes(
  db,
  {
    tipo = "todas",
    busca = "",
    categorias = [],
    inicio,
    fim,
    incluirIgnorados = false,
  } = {},
) {
  let sql = "SELECT * FROM transacoes";

  const condicoes = [];
  const parametros = [];

  if (tipo === "receita" || tipo === "despesa") {
    condicoes.push("tipo = ?");
    parametros.push(tipo);
  }

  if (!incluirIgnorados) {
    condicoes.push("ignorado = 0");
  }

  if (categorias.length > 0) {
    const marcadores = categorias.map(() => "?").join(", ");

    condicoes.push(`categoria IN (${marcadores})`);
    parametros.push(...categorias);
  }

  const termo = busca.trim();

  if (termo) {
    condicoes.push(
      "(descricao LIKE ? OR categoria LIKE ? OR COALESCE(anotacao, '') LIKE ?)",
    );
    parametros.push(`%${termo}%`, `%${termo}%`, `%${termo}%`);
  }

  if (inicio) {
    condicoes.push("data >= ?");
    parametros.push(inicio);
  }

  if (fim) {
    condicoes.push("data <= ?");
    parametros.push(fim);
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

export async function ultimasTransacoes(
  db,
  { limite = 4, inicio, fim, incluirIgnorados = false } = {},
) {
  const condicoes = [];
  const parametros = [];

  if (!incluirIgnorados) {
    condicoes.push("ignorado = 0");
  }

  if (inicio) {
    condicoes.push("data >= ?");
    parametros.push(inicio);
  }

  if (fim) {
    condicoes.push("data <= ?");
    parametros.push(fim);
  }

  const where = condicoes.length > 0 ? `WHERE ${condicoes.join(" AND ")}` : "";

  return db.getAllAsync(
    `SELECT * FROM transacoes ${where} ORDER BY data DESC, id DESC LIMIT ?`,
    ...parametros,
    limite,
  );
}

// ========================================
// 4. ATUALIZAR TRANSACAO
// ========================================

export async function atualizarTransacao(db, id, transacao) {
  const data = transacao.data || new Date().toISOString();

  const resultado = await db.runAsync(
    `UPDATE transacoes
        SET descricao = ?,
            valor = ?,
            tipo = ?,
            categoria = ?,
            data = ?,
            mes = ?,
            anotacao = ?,
            ignorado = ?
      WHERE id = ?`,
    transacao.descricao,
    Math.abs(Number(transacao.valor) || 0),
    transacao.tipo,
    transacao.categoria,
    data,
    chaveMes(data),
    transacao.anotacao?.trim() || null,
    transacao.ignorado ? 1 : 0,
    id,
  );

  return resultado.changes;
}

// ========================================
// 5. EXCLUIR
// ========================================

export async function excluirTransacao(db, id) {
  const resultado = await db.runAsync(
    "DELETE FROM transacoes WHERE id = ?",
    id,
  );

  return resultado.changes;
}

export async function limparTransacoes(db) {
  const resultado = await db.runAsync("DELETE FROM transacoes");

  return resultado.changes;
}

// ========================================
// 6. RESUMO DO PERIODO (receitas, despesas, saldo)
// ========================================

export async function obterResumo(db, { inicio, fim } = {}) {
  const condicoes = ["ignorado = 0"];
  const parametros = [];

  if (inicio) {
    condicoes.push("data >= ?");
    parametros.push(inicio);
  }

  if (fim) {
    condicoes.push("data <= ?");
    parametros.push(fim);
  }

  const linhas = await db.getAllAsync(
    `SELECT tipo, COALESCE(SUM(valor), 0) AS total
       FROM transacoes
      WHERE ${condicoes.join(" AND ")}
      GROUP BY tipo`,
    ...parametros,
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
// 7. RESUMO POR CATEGORIA
// ========================================

export async function resumoPorCategoria(db, tipo, { inicio, fim } = {}) {
  const condicoes = ["tipo = ?", "ignorado = 0"];
  const parametros = [tipo];

  if (inicio) {
    condicoes.push("data >= ?");
    parametros.push(inicio);
  }

  if (fim) {
    condicoes.push("data <= ?");
    parametros.push(fim);
  }

  return db.getAllAsync(
    `SELECT categoria, COALESCE(SUM(valor), 0) AS total
       FROM transacoes
      WHERE ${condicoes.join(" AND ")}
      GROUP BY categoria
      ORDER BY total DESC`,
    ...parametros,
  );
}

// ========================================
// 8. EVOLUCAO DOS ULTIMOS MESES
// ========================================

export async function evolucaoMensal(db, { meses = 6, ate } = {}) {
  const fim = ate ? new Date(ate) : new Date();
  const chaves = [];

  for (let i = meses - 1; i >= 0; i -= 1) {
    chaves.push(chaveMes(new Date(fim.getFullYear(), fim.getMonth() - i, 1, 12)));
  }

  const linhas = await db.getAllAsync(
    `SELECT mes,
            COALESCE(SUM(CASE WHEN tipo = 'receita' THEN valor ELSE 0 END), 0) AS receitas,
            COALESCE(SUM(CASE WHEN tipo = 'despesa' THEN valor ELSE 0 END), 0) AS despesas
       FROM transacoes
      WHERE ignorado = 0 AND mes IN (${chaves.map(() => "?").join(", ")})
      GROUP BY mes`,
    ...chaves,
  );

  const porMes = new Map(linhas.map((linha) => [linha.mes, linha]));

  return chaves.map((chave) => {
    const linha = porMes.get(chave);
    const [ano, mes] = chave.split("-").map(Number);

    return {
      chave,
      data: new Date(ano, mes - 1, 1, 12),
      receitas: linha?.receitas || 0,
      despesas: linha?.despesas || 0,
    };
  });
}

// ========================================
// 9. HISTORICO DE UMA CATEGORIA
// ========================================

export async function historicoCategoria(
  db,
  categoria,
  { meses = 6, ate } = {},
) {
  const fim = ate ? new Date(ate) : new Date();
  const chaves = [];

  for (let i = meses - 1; i >= 0; i -= 1) {
    chaves.push(chaveMes(new Date(fim.getFullYear(), fim.getMonth() - i, 1, 12)));
  }

  const linhas = await db.getAllAsync(
    `SELECT mes, COALESCE(SUM(valor), 0) AS total
       FROM transacoes
      WHERE ignorado = 0
        AND categoria = ?
        AND mes IN (${chaves.map(() => "?").join(", ")})
      GROUP BY mes`,
    categoria,
    ...chaves,
  );

  const porMes = new Map(linhas.map((linha) => [linha.mes, linha.total]));

  return chaves.map((chave) => {
    const [ano, mes] = chave.split("-").map(Number);

    return {
      chave,
      data: new Date(ano, mes - 1, 1, 12),
      total: porMes.get(chave) || 0,
    };
  });
}
