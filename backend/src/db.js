const Database = require("better-sqlite3");
const fs = require("fs");
const path = require("path");

const pasta = path.join(__dirname, "..", "data");
fs.mkdirSync(pasta, { recursive: true });

const caminhoBanco = process.env.DB_PATH || path.join(pasta, "orcamentos.db");

const db = new Database(caminhoBanco);
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

db.exec(`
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
  usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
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
  orcamento_id INTEGER NOT NULL REFERENCES orcamentos(id) ON DELETE CASCADE,
  valor REAL NOT NULL,
  forma TEXT NOT NULL DEFAULT '',
  data TEXT NOT NULL
);
`);

// Bancos criados na versão anterior ganham as colunas novas sem perder dados
function garantirColuna(tabela, coluna, definicao) {
  const existe = db
    .prepare(`PRAGMA table_info(${tabela})`)
    .all()
    .some((c) => c.name === coluna);
  if (!existe)
    db.exec(`ALTER TABLE ${tabela} ADD COLUMN ${coluna} ${definicao}`);
}
garantirColuna("usuarios", "tentativas_falhas", "INTEGER NOT NULL DEFAULT 0");
garantirColuna("usuarios", "bloqueado_ate", "TEXT");

module.exports = db;
