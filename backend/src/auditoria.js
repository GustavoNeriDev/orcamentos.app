const db = require("./db");

// Registra quem fez o quê. Textos são cortados para o log não crescer sem controle.
function registrar(req, acao, detalhe = "", email = null) {
  const quem = email ?? req.usuario?.email ?? null;
  db.prepare(
    "INSERT INTO auditoria (quando, email, ip, acao, detalhe) VALUES (?, ?, ?, ?, ?)",
  ).run(
    new Date().toISOString(),
    quem && String(quem).slice(0, 120),
    req.ip,
    acao,
    String(detalhe).slice(0, 300),
  );
}

module.exports = { registrar };
