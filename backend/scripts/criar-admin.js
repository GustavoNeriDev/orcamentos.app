require("dotenv").config();

const readline = require("node:readline/promises");
const bcrypt = require("bcryptjs");
const { iniciar, exec } = require("../src/db");

function perguntarSenha(mensagem) {
  return new Promise((resolve, reject) => {
    const stdin = process.stdin;

    if (!stdin.isTTY) {
      return reject(new Error("Execute o script em um terminal interativo."));
    }

    let senha = "";
    const modoOriginal = stdin.isRaw;

    process.stdout.write(mensagem);
    stdin.setRawMode(true);
    stdin.resume();
    stdin.setEncoding("utf8");

    function finalizar() {
      stdin.removeListener("data", receberTecla);
      stdin.setRawMode(modoOriginal || false);
      process.stdout.write("\n");
    }

    function receberTecla(tecla) {
      if (tecla === "\u0003") {
        finalizar();
        reject(new Error("Operação cancelada."));
        return;
      }

      if (tecla === "\r" || tecla === "\n") {
        finalizar();
        resolve(senha);
        return;
      }

      if (tecla === "\u007f" || tecla === "\b") {
        senha = Array.from(senha).slice(0, -1).join("");
        return;
      }

      if (tecla >= " ") {
        senha += tecla;
      }
    }

    stdin.on("data", receberTecla);
  });
}

(async () => {
  try {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
    });

    const email = (await rl.question("E-mail do administrador: "))
      .trim()
      .toLowerCase();

    rl.close();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new Error("E-mail inválido.");
    }

    const senha = await perguntarSenha("Senha (mínimo 10 caracteres): ");

    if (senha.length < 10 || senha.length > 200) {
      throw new Error("A senha deve ter entre 10 e 200 caracteres.");
    }

    await iniciar();

    const senhaHash = await bcrypt.hash(senha, 12);

    await exec(
      `INSERT INTO usuarios (email, senha_hash)
       VALUES (?, ?)`,
      [email, senhaHash],
    );

    console.log("Administrador criado com sucesso.");
  } catch (erro) {
    console.error("Erro:", erro.message);
    process.exitCode = 1;
  }
})();
