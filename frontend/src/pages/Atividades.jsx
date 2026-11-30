import { useEffect, useState } from "react";
import Icone from "../components/Icone.jsx";
import { api } from "../api.js";

const ROTULOS = {
  login: "Entrou no sistema",
  login_falhou: "Tentativa de login falhou",
  login_bloqueado: "Login bloqueado (muitas tentativas)",
  sair: "Saiu do sistema",
  orcamento_criado: "Criou orçamento",
  orcamento_editado: "Editou orçamento",
  orcamento_excluido: "Excluiu orçamento",
  entrega_alterada: "Alterou a entrega",
  pagamento_registrado: "Registrou pagamento",
  pagamento_excluido: "Excluiu pagamento",
};
// ações em vermelho: merecem atenção
const ALERTA = new Set([
  "login_falhou",
  "login_bloqueado",
  "orcamento_excluido",
  "pagamento_excluido",
]);

export default function Atividades() {
  const [lista, setLista] = useState(null);
  const [erro, setErro] = useState("");

  useEffect(() => {
    api
      .auditoria()
      .then(setLista)
      .catch((e) => setErro(e.message));
  }, []);

  return (
    <section className="card">
      <header className="card-topo">
        <Icone nome="escudo" />
        <h2>Atividades recentes</h2>
      </header>
      {erro && (
        <p className="erro" role="alert">
          {erro}
        </p>
      )}
      {!lista && !erro && <p className="vazio">Carregando…</p>}
      {lista && !lista.length && (
        <p className="vazio">Nenhuma atividade registrada ainda.</p>
      )}
      {lista && lista.length > 0 && (
        <div className="tabela-wrap">
          <table>
            <thead>
              <tr>
                <th>Data e hora</th>
                <th>Usuário</th>
                <th>O que aconteceu</th>
                <th>Detalhe</th>
                <th>IP</th>
              </tr>
            </thead>
            <tbody>
              {lista.map((a) => (
                <tr key={a.id}>
                  <td>
                    {new Date(a.quando).toLocaleString("pt-BR", {
                      dateStyle: "short",
                      timeStyle: "medium",
                    })}
                  </td>
                  <td>{a.email || "—"}</td>
                  <td className={ALERTA.has(a.acao) ? "neg" : ""}>
                    {ROTULOS[a.acao] || a.acao}
                  </td>
                  <td>{a.detalhe || "—"}</td>
                  <td>{a.ip ? a.ip.replace("::ffff:", "") : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="nota" style={{ padding: "12px 18px" }}>
        Mostra as últimas 300 atividades.
      </p>
    </section>
  );
}
