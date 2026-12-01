const jwt = require('jsonwebtoken');
const { um } = require('../db');
const cookies = require('../cookies');

// Exige um login válido: cookie com JWT assinado E sessão ainda ativa no banco
// (assim o "Sair" e a remoção de um usuário encerram o acesso na hora).
module.exports = async function auth(req, res, next) {
  const token = cookies.ler(req);
  if (!token) return res.status(401).json({ erro: 'Não autenticado.' });

  let dados;
  try {
    dados = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return res.status(401).json({ erro: 'Sessão expirada. Entre novamente.' });
  }

  let sessao;
  try {
    sessao = await um('SELECT revogada, expira_em FROM sessoes WHERE id = ?', [dados.jti]);
  } catch (e) {
    return next(e);
  }

  if (!sessao || sessao.revogada || new Date(sessao.expira_em) < new Date()) {
    return res.status(401).json({ erro: 'Sessão expirada. Entre novamente.' });
  }
  if (dados.papel !== 'adm') return res.status(403).json({ erro: 'Acesso restrito ao administrador.' });

  req.usuario = { id: dados.sub, email: dados.email, sessao: dados.jti };
  next();
};
