const { exec } = require('./db');

// Registra quem fez o quê. Textos são cortados para o log não crescer sem controle.
// Se o registro falhar, só avisa no console: nunca derruba a ação do usuário.
async function registrar(req, acao, detalhe = '', email = null) {
  try {
    const quem = email ?? req.usuario?.email ?? null;
    await exec('INSERT INTO auditoria (quando, email, ip, acao, detalhe) VALUES (?, ?, ?, ?, ?)', [
      new Date().toISOString(),
      quem && String(quem).slice(0, 120),
      req.ip ?? null,
      acao,
      String(detalhe).slice(0, 300),
    ]);
  } catch (e) {
    console.error('Falha ao registrar atividade:', e.message);
  }
}

module.exports = { registrar };
