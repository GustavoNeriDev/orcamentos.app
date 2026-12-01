// Express 4 não captura erros de funções async sozinho. Este envelope manda o erro para o tratador geral.
module.exports = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
