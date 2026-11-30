const crypto = require("crypto");
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const rateLimit = require("express-rate-limit");
const db = require("../db");
const auth = require("../middleware/auth");
const cookies = require("../cookies");
const { registrar } = require("../auditoria");

const router = express.Router();
const MAX_FALHAS = 5;
const BLOQUEIO_MIN = 15;
const SESSAO_HORAS = Number(process.env.SESSAO_HORAS) || 8;
// usado quando o e-mail não existe, para o tempo de resposta ser parecido nos dois casos
const HASH_FALSO = bcrypt.hashSync("senha-falsa-para-igualar-o-tempo", 12);

const limite = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { erro: "Muitas tentativas. Tente de novo em alguns minutos." },
});

router.post("/login", limite, (req, res) => {
  const email = String(req.body.email || "")
    .trim()
    .toLowerCase();
  const senha = String(req.body.senha || "");
  const u = db.prepare("SELECT * FROM usuarios WHERE email = ?").get(email);
  const agora = new Date();

  if (u?.bloqueado_ate && new Date(u.bloqueado_ate) > agora) {
    registrar(req, "login_bloqueado", "", email);
    return res
      .status(429)
      .json({
        erro: "Conta bloqueada por tentativas incorretas. Tente de novo em alguns minutos.",
      });
  }

  const senhaOk = bcrypt.compareSync(senha, u ? u.senha_hash : HASH_FALSO);
  if (!u || !senhaOk) {
    if (u) {
      const falhas = u.tentativas_falhas + 1;
      const bloquear = falhas >= MAX_FALHAS;
      db.prepare(
        "UPDATE usuarios SET tentativas_falhas = ?, bloqueado_ate = ? WHERE id = ?",
      ).run(
        bloquear ? 0 : falhas,
        bloquear
          ? new Date(agora.getTime() + BLOQUEIO_MIN * 60000).toISOString()
          : null,
        u.id,
      );
    }
    registrar(req, "login_falhou", "", email);
    return res.status(401).json({ erro: "E-mail ou senha incorretos." });
  }

  const anterior = u.ultimo_acesso;
  db.prepare(
    "UPDATE usuarios SET tentativas_falhas = 0, bloqueado_ate = NULL, ultimo_acesso = ? WHERE id = ?",
  ).run(agora.toISOString(), u.id);
  db.prepare("DELETE FROM sessoes WHERE expira_em < ?").run(
    agora.toISOString(),
  );

  const sessaoId = crypto.randomUUID();
  const expira = new Date(agora.getTime() + SESSAO_HORAS * 3600 * 1000);
  db.prepare(
    "INSERT INTO sessoes (id, usuario_id, criada_em, expira_em) VALUES (?, ?, ?, ?)",
  ).run(sessaoId, u.id, agora.toISOString(), expira.toISOString());

  const token = jwt.sign(
    { sub: u.id, email: u.email, papel: "adm", jti: sessaoId },
    process.env.JWT_SECRET,
    {
      expiresIn: `${SESSAO_HORAS}h`,
    },
  );
  cookies.definir(res, token, SESSAO_HORAS);
  registrar(req, "login", "", u.email);
  res.json({ email: u.email, ultimo_acesso: anterior });
});

// Diz se há um login ativo (o frontend usa ao abrir a página)
router.get("/eu", auth, (req, res) => res.json({ email: req.usuario.email }));

// Encerra a sessão de verdade: o token deixa de valer mesmo que alguém o tenha copiado
router.post("/sair", (req, res) => {
  const token = cookies.ler(req);
  if (token) {
    try {
      const d = jwt.verify(token, process.env.JWT_SECRET, {
        ignoreExpiration: true,
      });
      db.prepare("UPDATE sessoes SET revogada = 1 WHERE id = ?").run(d.jti);
      registrar(req, "sair", "", d.email);
    } catch {
      /* token inválido: só limpa o cookie */
    }
  }
  cookies.limpar(res);
  res.status(204).end();
});

module.exports = router;
