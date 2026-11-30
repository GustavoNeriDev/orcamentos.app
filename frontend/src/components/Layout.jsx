import { useState } from "react";
import Icone from "./Icone.jsx";
import { Sino } from "./Avisos.jsx";
import { MARCA } from "../marca.js";

const ITENS = [
  { id: "dashboard", rotulo: "Dashboard", icone: "casa" },
  { id: "novo", rotulo: "Novo Orçamento", icone: "mais" },
  { id: "orcamentos", rotulo: "Meus Orçamentos", icone: "lista" },
  { id: "clientes", rotulo: "Clientes", icone: "pessoas" },
  { id: "tecidos", rotulo: "Tecidos", icone: "camadas" },
  { id: "relatorios", rotulo: "Relatórios", icone: "grafico" },
  { id: "atividades", rotulo: "Atividades", icone: "escudo" },
  { id: "config", rotulo: "Configurações", icone: "ajustes" },
];

export function Sidebar({ pagina, aoEscolher, aoSair }) {
  const [temLogo, setTemLogo] = useState(true);
  return (
    <aside className="sidebar">
      <div className="marca">
        {temLogo ? (
          <img
            src="/logo.png"
            alt={MARCA.nome}
            onError={() => setTemLogo(false)}
          />
        ) : (
          <span className="marca-texto">{MARCA.nome}</span>
        )}
      </div>
      <nav>
        {ITENS.map((i) => (
          <button
            key={i.id}
            className={`nav-item ${pagina === i.id ? "ativo" : ""}`}
            onClick={() => aoEscolher(i.id)}
          >
            <Icone nome={i.icone} /> {i.rotulo}
          </button>
        ))}
        <hr />
        <button className="nav-item" onClick={aoSair}>
          <Icone nome="sair" /> Sair
        </button>
      </nav>
      <p className="slogan">{MARCA.slogan}</p>
    </aside>
  );
}

export function Topo({
  titulo,
  subtitulo,
  email,
  tema,
  aoAlternarTema,
  aoMenu,
  avisos,
  aoVerAviso,
}) {
  return (
    <header className="topo">
      <button
        className="icone-btn menu-btn"
        onClick={aoMenu}
        aria-label="Abrir menu"
      >
        <Icone nome="menu" size={24} />
      </button>
      <div className="topo-titulo">
        <h1>{titulo}</h1>
        {subtitulo && <p>{subtitulo}</p>}
      </div>
      <Sino avisos={avisos} aoVer={aoVerAviso} />
      <button
        className="icone-btn"
        onClick={aoAlternarTema}
        aria-label={tema === "claro" ? "Usar tela escura" : "Usar tela clara"}
        title="Alternar tela clara/escura"
      >
        <Icone nome={tema === "claro" ? "lua" : "sol"} size={22} />
      </button>
      <div className="usuario">
        <span className="avatar">
          <Icone nome="usuario" />
        </span>
        <div>
          <strong title={email}>{email}</strong>
          <small>ADM</small>
        </div>
      </div>
    </header>
  );
}

export function Rodape() {
  const ultimo = localStorage.getItem("ultimo_acesso");
  const texto = ultimo
    ? new Date(ultimo)
        .toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" })
        .replace(",", " às")
    : "primeiro acesso";
  return (
    <footer className="rodape">
      <span>
        <Icone nome="escudo" size={18} /> Sistema seguro • Acesso restrito ao
        administrador
      </span>
      <span>
        <Icone nome="calendario" size={18} /> Último acesso: {texto}
      </span>
    </footer>
  );
}
