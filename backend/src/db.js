require('dotenv').config();
const { createClient } = require('@libsql/client');
const fs = require('fs');
const path = require('path');

// Produção: banco na nuvem (Turso), que não é apagado quando o servidor reinicia.
// Sem TURSO_DATABASE_URL (desenvolvimento no seu computador): arquivo local em backend/data.
let url = process.env.TURSO_DATABASE_URL;
if (!url) {
  const pasta = process.env.DATA_DIR || path.join(__dirname, '..', 'data');
  fs.mkdirSync(pasta, { recursive: true });
  url = 'file:' + path.join(pasta, 'orcamentos.db');
}
const client = createClient({ url, authToken: process.env.TURSO_AUTH_TOKEN });

const ESQUEMA = `
CREATE TABLE IF NOT EXISTS usuarios (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT UNIQUE NOT NULL,
  senha_hash TEXT NOT NULL,
  ultimo_acesso TEXT,
  tentativas_falhas INTEGER NOT NULL DEFAULT 0,
  bloqueado_ate TEXT
);

CREATE TABLE IF NOT EXISTS sessoes (
  id TEXT PRIMARY KEY,
  usuario_id INTEGER NOT NULL,
  criada_em TEXT NOT NULL,
  expira_em TEXT NOT NULL,
  revogada INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS auditoria (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  quando TEXT NOT NULL,
  email TEXT,
  ip TEXT,
  acao TEXT NOT NULL,
  detalhe TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS orcamentos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nome_cliente TEXT NOT NULL,
  telefone_cliente TEXT NOT NULL DEFAULT '',
  tecido TEXT NOT NULL DEFAULT '',
  modelo_tecido TEXT NOT NULL DEFAULT '',
  valor_orcamento REAL NOT NULL,
  custo REAL NOT NULL DEFAULT 0,
  previsao_entrega TEXT,
  entrega_concluida INTEGER NOT NULL DEFAULT 0,
  entregue_em TEXT,
  anotacoes TEXT NOT NULL DEFAULT '',
  criado_em TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS pagamentos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  orcamento_id INTEGER NOT NULL,
  valor REAL NOT NULL,
  forma TEXT NOT NULL DEFAULT '',
  data TEXT NOT NULL
);
`;

// Cria as tabelas se ainda não existirem (chamado uma vez quando o servidor liga)
const iniciar = () => client.executeMultiple(ESQUEMA);

// Ajudantes: todos(...) devolve várias linhas, um(...) devolve uma linha, exec(...) altera dados
async function todos(sql, args = []) {
  const r = await client.execute({ sql, args });
  return r.rows.map((linha) => ({ ...linha }));
}
async function um(sql, args = []) {
  return (await todos(sql, args))[0];
}
async function exec(sql, args = []) {
  const r = await client.execute({ sql, args });
  return { mudancas: r.rowsAffected, id: Number(r.lastInsertRowid ?? 0) };
}
// Vários comandos de uma vez: ou todos acontecem, ou nenhum
const lote = (comandos) => client.batch(comandos, 'write');

module.exports = { iniciar, todos, um, exec, lote };
