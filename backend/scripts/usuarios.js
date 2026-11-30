// node scripts/usuarios.js listar
// node scripts/usuarios.js remover email@exemplo.com
const db = require("../src/db");

const [comando, email] = process.argv.slice(2);

if (comando === "listar") {
  const lista = db
    .prepare("SELECT email, ultimo_acesso FROM usuarios ORDER BY email")
    .all();
  if (!lista.length) console.log("Nenhum usuário cadastrado.");
  for (const u of lista) {
    const acesso = u.ultimo_acesso
      ? new Date(u.ultimo_acesso).toLocaleString("pt-BR")
      : "nunca entrou";
    console.log(`${u.email}  (último acesso: ${acesso})`);
  }
} else if (comando === "remover" && email) {
  const r = db
    .prepare("DELETE FROM usuarios WHERE email = ?")
    .run(email.trim().toLowerCase());
  console.log(
    r.changes
      ? "Usuário removido. O acesso dele foi encerrado."
      : "Usuário não encontrado.",
  );
} else {
  console.log(
    "Uso:\n  node scripts/usuarios.js listar\n  node scripts/usuarios.js remover email@exemplo.com",
  );
}
