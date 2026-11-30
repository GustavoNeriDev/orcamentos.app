import { useState } from "react";
import { api } from "../api.js";
import { MARCA } from "../marca.js";

export default function Login({ aoEntrar }) {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);

  async function enviar(e) {
    e.preventDefault();
    setErro("");
    setCarregando(true);
    try {
      const r = await api.login(email, senha);
      if (r.ultimo_acesso)
        localStorage.setItem("ultimo_acesso", r.ultimo_acesso);
      else localStorage.removeItem("ultimo_acesso");
      aoEntrar(r.email);
    } catch (err) {
      setErro(err.message);
      setCarregando(false);
    }
  }

  return (
    <main className="login">
      <form className="login-card" onSubmit={enviar}>
        <h1>{MARCA.nome}</h1>
        <p className="nota">Acesso restrito a usuários autorizados</p>
        <label>
          E-mail
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="username"
            required
            autoFocus
          />
        </label>
        <label>
          Senha
          <input
            type="password"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            autoComplete="current-password"
            required
          />
        </label>
        {erro && (
          <p className="erro" role="alert">
            {erro}
          </p>
        )}
        <button className="btn" disabled={carregando}>
          {carregando ? "Entrando…" : "Entrar"}
        </button>
      </form>
    </main>
  );
}
