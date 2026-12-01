const bcrypt = require('bcryptjs');
const { iniciar, exec } = require('../src/db');

const [email, senha] = process.argv.slice(2);
if (!email || !senha || senha.length < 10) {
  console.log('Uso: npm run criar-admin -- email@exemplo.com "senha-com-10-ou-mais-caracteres"');
  process.exit(1);
}

(async () => {
  await iniciar();
  await exec(
    `INSERT INTO usuarios (email, senha_hash) VALUES (?, ?)
     ON CONFLICT(email) DO UPDATE SET senha_hash = excluded.senha_hash, tentativas_falhas = 0, bloqueado_ate = NULL`,
    [email.trim().toLowerCase(), await bcrypt.hash(senha, 12)]
  );
  console.log('Usuário salvo:', email);
})().catch((e) => {
  console.error('Erro:', e.message);
  process.exit(1);
});
