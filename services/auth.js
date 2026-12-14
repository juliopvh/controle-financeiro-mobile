/*
  CONTAS LOCAIS: cadastro, login e senha

  Nada e enviado para servidores. A senha nunca e salva em texto puro:
  guardamos apenas um hash SHA-256 com sal aleatorio por conta e uma
  chave secreta extra (pepper) que fica no cofre protegido do aparelho.
*/
import * as Crypto from "expo-crypto";

import { lerChave, salvarChave } from "./cofre";

const CHAVE_PEPPER = "md_pepper";
const ITERACOES_HASH = 120;

export const SENHA_MINIMA = 6;

function paraHex(bytes) {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

// Segredo do aparelho: sem ele, o hash salvo no banco nao serve para
// testar senhas em outro lugar.
async function obterPepper() {
  const existente = await lerChave(CHAVE_PEPPER);

  if (existente) {
    return existente;
  }

  const novo = paraHex(await Crypto.getRandomBytesAsync(32));

  await salvarChave(CHAVE_PEPPER, novo);

  return novo;
}

async function derivarHash(senha, sal) {
  const pepper = await obterPepper();

  let hash = await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    `${sal}:${senha}:${pepper}`,
  );

  for (let i = 0; i < ITERACOES_HASH; i += 1) {
    hash = await Crypto.digestStringAsync(
      Crypto.CryptoDigestAlgorithm.SHA256,
      `${hash}:${sal}`,
    );
  }

  return hash;
}

export function normalizarEmail(email = "") {
  return String(email).trim().toLowerCase();
}

export function emailValido(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizarEmail(email));
}

function erro(codigo, mensagem) {
  const falha = new Error(mensagem);
  falha.codigo = codigo;

  return falha;
}

export async function buscarUsuarioPorId(db, id) {
  return db.getFirstAsync("SELECT * FROM usuarios WHERE id = ?", id);
}

export async function criarUsuario(db, { nome, email, senha }) {
  const emailNormalizado = normalizarEmail(email);
  const existente = await db.getFirstAsync(
    "SELECT id FROM usuarios WHERE email = ?",
    emailNormalizado,
  );

  if (existente) {
    throw erro("email_em_uso", "Já existe uma conta com este e-mail.");
  }

  const sal = paraHex(await Crypto.getRandomBytesAsync(16));
  const hash = await derivarHash(senha, sal);

  const resultado = await db.runAsync(
    `INSERT INTO usuarios
      (nome, email, senha_hash, senha_salt, biometria_ativa, criado_em)
      VALUES (?, ?, ?, ?, 0, ?)`,
    String(nome).trim(),
    emailNormalizado,
    hash,
    sal,
    new Date().toISOString(),
  );

  const id = resultado.lastInsertRowId;

  // Banco de uma versao anterior (sem contas): os lancamentos antigos
  // passam a pertencer a primeira conta criada no aparelho.
  const total = await db.getFirstAsync("SELECT COUNT(*) AS total FROM usuarios");

  if (total?.total === 1) {
    await db.runAsync(
      "UPDATE transacoes SET usuario_id = ? WHERE usuario_id IS NULL",
      id,
    );
  }

  return buscarUsuarioPorId(db, id);
}

export async function autenticarUsuario(db, email, senha) {
  const registro = await db.getFirstAsync(
    "SELECT * FROM usuarios WHERE email = ?",
    normalizarEmail(email),
  );

  if (!registro) {
    return null;
  }

  const hash = await derivarHash(senha, registro.senha_salt);

  return hash === registro.senha_hash ? registro : null;
}

export async function definirBiometriaUsuario(db, id, ativa) {
  await db.runAsync(
    "UPDATE usuarios SET biometria_ativa = ? WHERE id = ?",
    ativa ? 1 : 0,
    id,
  );
}

// Confere a senha de uma conta sem iniciar sessao.
export async function verificarSenha(db, id, senha) {
  const registro = await buscarUsuarioPorId(db, id);

  if (!registro) {
    return false;
  }

  const hash = await derivarHash(senha, registro.senha_salt);

  return hash === registro.senha_hash;
}

// Exclui a conta e todos os lancamentos dela. Roda em uma transacao:
// ou tudo sai do banco, ou nada sai.
export async function excluirConta(db, id) {
  await db.withTransactionAsync(async () => {
    await db.runAsync("DELETE FROM transacoes WHERE usuario_id = ?", id);
    await db.runAsync("DELETE FROM usuarios WHERE id = ?", id);
  });
}

// Grava uma nova senha (sal novo + hash novo). A validacao do tamanho
// fica nas telas, como no cadastro.
export async function redefinirSenha(db, id, novaSenha) {
  const registro = await buscarUsuarioPorId(db, id);

  if (!registro) {
    throw erro("sessao", "Conta não encontrada.");
  }

  const sal = paraHex(await Crypto.getRandomBytesAsync(16));
  const hash = await derivarHash(novaSenha, sal);

  await db.runAsync(
    "UPDATE usuarios SET senha_hash = ?, senha_salt = ? WHERE id = ?",
    hash,
    sal,
    id,
  );

  return buscarUsuarioPorId(db, id);
}
