const jwt = require("jsonwebtoken");
const db = require("../db");
const cookies = require("../cookies");

// Exige um login válido: cookie com JWT assinado E sessão ainda ativa no banco
// (assim o "Sair" e a remoção de um usuário encerram o acesso na hora).
module.exports = function auth(req, res, next) {
  const token = cookies.ler(req);
  if (!token) return res.status(401).json({ erro: "Não autenticado." });
  try {
    const d = jwt.verify(token, process.env.JWT_SECRET);
    const s = db
      .prepare("SELECT revogada, expira_em FROM sessoes WHERE id = ?")
      .get(d.jti);
    if (!s || s.revogada || new Date(s.expira_em) < new Date())
      throw new Error("sessão inválida");
    if (d.papel !== "adm")
      return res
        .status(403)
        .json({ erro: "Acesso restrito ao administrador." });
    req.usuario = { id: d.sub, email: d.email, sessao: d.jti };
    next();
  } catch {
    res.status(401).json({ erro: "Sessão expirada. Entre novamente." });
  }
};
