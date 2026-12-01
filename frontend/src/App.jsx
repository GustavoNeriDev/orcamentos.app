import { useCallback, useEffect, useRef, useState } from "react";
import { api } from "./api.js";
import { useTema } from "./theme.js";
import { numero, avisosEntrega } from "./format.js";
import { Sidebar, Topo, Rodape } from "./components/Layout.jsx";
import OrcamentoForm from "./components/OrcamentoForm.jsx";
import Detalhe from "./components/Detalhe.jsx";
import { Faixa } from "./components/Avisos.jsx";
import Login from "./pages/Login.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Orcamentos from "./pages/Orcamentos.jsx";
import { Clientes, Tecidos } from "./pages/Resumos.jsx";
import Atividades from "./pages/Atividades.jsx";
import Configuracoes from "./pages/Configuracoes.jsx";

const TITULOS = {
  dashboard: "Dashboard",
  orcamentos: "Meus Orçamentos",
  clientes: "Clientes",
  tecidos: "Tecidos",
  relatorios: "Relatórios",
  atividades: "Atividades",
  config: "Configurações",
};

export default function App() {
  const [tema, setTema] = useTema();
  const [sessao, setSessao] = useState({ email: null });
  const [pagina, setPagina] = useState("dashboard");
  const [orcamentos, setOrcamentos] = useState([]);
  const [dash, setDash] = useState(null);
  const [erro, setErro] = useState("");
  const [form, setForm] = useState(null);
  const [detalheId, setDetalheId] = useState(null);
  const [menuAberto, setMenuAberto] = useState(false);

  // Evita que uma verificação antiga sobrescreva um login recente.
  const verificacaoRef = useRef(0);

  const logado = !!sessao.email;

  const carregar = useCallback(async () => {
    try {
      const [lista, resumo] = await Promise.all([
        api.listar(),
        api.dashboard(),
      ]);

      setOrcamentos(lista);
      setDash(resumo);
      setErro("");
    } catch (e) {
      setErro(e.message);
    }
  }, []);

  // Verifica a sessão em segundo plano, sem bloquear a tela de login.
  useEffect(() => {
    const tentativa = verificacaoRef.current;

    api
      .eu()
      .then((r) => {
        if (verificacaoRef.current !== tentativa) return;

        setSessao({ email: r.email });
      })
      .catch(() => {
        if (verificacaoRef.current !== tentativa) return;

        setSessao({ email: null });
      });
  }, []);

  useEffect(() => {
    if (logado) carregar();
  }, [logado, carregar]);

  // Atualiza automaticamente a cada 5 minutos.
  useEffect(() => {
    if (!logado) return undefined;

    const t = setInterval(carregar, 5 * 60 * 1000);

    return () => clearInterval(t);
  }, [logado, carregar]);

  // A tela de login aparece imediatamente, sem esperar /auth/eu.
  if (!logado) {
    return (
      <Login
        aoEntrar={(email) => {
          verificacaoRef.current++;
          setSessao({ email });
        }}
      />
    );
  }

  const sair = async () => {
    verificacaoRef.current++;

    try {
      await api.sair();
    } catch {
      // Mesmo com erro, volta para a tela de login.
    }

    setSessao({ email: null });
    setOrcamentos([]);
    setDash(null);
    setPagina("dashboard");
  };

  // Executa uma ação na API, recarrega os dados e mostra o erro.
  const tentar = async (fn) => {
    try {
      await fn();
      await carregar();
    } catch (e) {
      alert(e.message);
    }
  };

  const escolher = (id) => {
    setMenuAberto(false);

    if (id === "novo") setForm({});
    else setPagina(id);
  };

  const acoes = {
    ver: (o) => setDetalheId(o.id),

    editar: (o) => {
      setDetalheId(null);
      setForm({ orcamento: o });
    },

    excluir: (o) =>
      window.confirm(
        `Excluir o orçamento ${numero(o.id)} de ${o.nome_cliente}? Os pagamentos dele também serão apagados.`,
      ) && tentar(() => api.excluir(o.id)),

    alternarEntrega: (o) => tentar(() => api.alternarEntrega(o.id)),
  };

  const detalhe = orcamentos.find((o) => o.id === detalheId);
  const avisos = avisosEntrega(orcamentos);
  const novo = () => setForm({});

  return (
    <div className={`app ${menuAberto ? "menu-aberto" : ""}`}>
      <Sidebar pagina={pagina} aoEscolher={escolher} aoSair={sair} />

      <div className="cortina" onClick={() => setMenuAberto(false)} />

      <div className="principal">
        <Topo
          titulo={TITULOS[pagina]}
          subtitulo={pagina === "dashboard" ? "Bem-vindo!" : ""}
          email={sessao.email}
          avisos={avisos}
          aoVerAviso={acoes.ver}
          tema={tema}
          aoAlternarTema={() => setTema(tema === "claro" ? "escuro" : "claro")}
          aoMenu={() => setMenuAberto(true)}
        />

        <main className="conteudo">
          {erro && (
            <p className="erro" role="alert">
              {erro}
            </p>
          )}

          {pagina === "dashboard" && (
            <Faixa avisos={avisos} aoVer={acoes.ver} />
          )}

          {pagina === "dashboard" && (
            <Dashboard
              dash={dash}
              orcamentos={orcamentos}
              acoes={acoes}
              aoNovo={novo}
            />
          )}

          {pagina === "orcamentos" && (
            <Orcamentos orcamentos={orcamentos} acoes={acoes} aoNovo={novo} />
          )}

          {pagina === "clientes" && <Clientes orcamentos={orcamentos} />}

          {pagina === "tecidos" && <Tecidos orcamentos={orcamentos} />}

          {pagina === "relatorios" && (
            <section className="card">
              <header className="card-topo">
                <h2>Relatórios</h2>
              </header>

              <p className="vazio">
                Os relatórios chegam numa próxima versão. Por enquanto, o
                dashboard mostra o resumo do mês.
              </p>
            </section>
          )}

          {pagina === "atividades" && <Atividades />}

          {pagina === "config" && (
            <Configuracoes tema={tema} aoEscolherTema={setTema} />
          )}
        </main>

        <Rodape />
      </div>

      {form && (
        <OrcamentoForm
          orcamento={form.orcamento}
          aoFechar={() => setForm(null)}
          aoSalvar={async () => {
            setForm(null);
            await carregar();
          }}
        />
      )}

      {detalhe && (
        <Detalhe
          o={detalhe}
          aoFechar={() => setDetalheId(null)}
          aoPagar={(id, dados) => tentar(() => api.pagar(id, dados))}
          aoExcluirPagamento={(id) => tentar(() => api.excluirPagamento(id))}
          aoAlternarEntrega={(o) => tentar(() => api.alternarEntrega(o.id))}
          aoEditar={acoes.editar}
        />
      )}
    </div>
  );
}
