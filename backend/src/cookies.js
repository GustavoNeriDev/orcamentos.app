const NOME = "sessao";
const https = () => process.env.COOKIE_SECURE === "true";
// httpOnly: o JavaScript da página não consegue ler o cookie (protege contra roubo por XSS)
// sameSite strict: o navegador não envia o cookie em requisições vindas de outros sites
const base = { httpOnly: true, sameSite: "strict", path: "/" };

function ler(req) {
  for (const par of (req.headers.cookie || "").split(";")) {
    const i = par.indexOf("=");
    if (i > 0 && par.slice(0, i).trim() === NOME) {
      try {
        return decodeURIComponent(par.slice(i + 1).trim());
      } catch {
        return null;
      }
    }
  }
  return null;
}

const definir = (res, token, horas) =>
  res.cookie(NOME, token, {
    ...base,
    secure: https(),
    maxAge: horas * 3600 * 1000,
  });
const limpar = (res) => res.clearCookie(NOME, { ...base, secure: https() });

module.exports = { ler, definir, limpar, https };
