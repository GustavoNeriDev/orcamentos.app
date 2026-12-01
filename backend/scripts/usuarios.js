// node scripts/usuarios.js listar
// node scripts/usuarios.js remover email@exemplo.com
const { iniciar, todos, um, lote } = require('../src/db');

const [comando, email] = process.argv.slice(2);

(async () => {
  await iniciar();
  if (comando === 'listar') {
    const lista = await todos('SELECT email, ultimo_acesso FROM usuarios ORDER BY email');
    if (!lista.length) console.log('Nenhum usuário cadastrado.');
    for (const u of lista) {
      const acesso = u.ultimo_acesso ? new Date(u.ultimo_acesso).toLocaleString('pt-BR') : 'nunca entrou';
      console.log(`${u.email}  (último acesso: ${acesso})`);
    }
  } else if (comando === 'remover' && email) {
    const u = await um('SELECT id FROM usuarios WHERE email = ?', [email.trim().toLowerCase()]);
    if (!u) return console.log('Usuário não encontrado.');
    await lote([
      { sql: 'DELETE FROM sessoes WHERE usuario_id = ?', args: [u.id] },
      { sql: 'DELETE FROM usuarios WHERE id = ?', args: [u.id] },
    ]);
    console.log('Usuário removido. O acesso dele foi encerrado.');
  } else {
    console.log('Uso:\n  node scripts/usuarios.js listar\n  node scripts/usuarios.js remover email@exemplo.com');
  }
})().catch((e) => {
  console.error('Erro:', e.message);
  process.exit(1);
});
