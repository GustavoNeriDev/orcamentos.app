// Origens extras aceitas (só para desenvolvimento), separadas por vírgula.
// Ex.: ORIGENS_PERMITIDAS=http://localhost:5173
const permitidas = (process.env.ORIGENS_PERMITIDAS || "")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

// Proteção extra contra CSRF: pedidos que alteram dados só valem se vierem do próprio sistema
module.exports = function verificarOrigem(req, res, next) {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return next();

  const origem = req.headers.origin;
  if (origem) {
    let host = null;
    try {
      host = new URL(origem).host;
    } catch {
      /* origem inválida */
    }
    if (!permitidas.includes(origem) && host !== req.headers.host) {
      console.warn(
        `Origem recusada: Origin=${origem} Host=${req.headers.host}`,
      );
      return res.status(403).json({ erro: "Origem não permitida." });
    }
  } else {
    const site = req.headers["sec-fetch-site"];
    if (site && !["same-origin", "none"].includes(site)) {
      return res.status(403).json({ erro: "Origem não permitida." });
    }
  }
  next();
};
