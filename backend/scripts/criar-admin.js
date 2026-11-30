const bcrypt = require("bcryptjs");
const db = require("../src/db");

const [email, senha] = process.argv.slice(2);
if (!email || !senha || senha.length < 10) {
  console.log(
    'Uso: npm run criar-admin -- email@exemplo.com "senha-com-10-ou-mais-caracteres"',
  );
  process.exit(1);
}

db.prepare(
  `INSERT INTO usuarios (email, senha_hash) VALUES (?, ?)
   ON CONFLICT(email) DO UPDATE SET senha_hash = excluded.senha_hash, tentativas_falhas = 0, bloqueado_ate = NULL`,
).run(email.trim().toLowerCase(), bcrypt.hashSync(senha, 12));

console.log("Usuário salvo:", email);
