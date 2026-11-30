import { useEffect, useRef, useState } from "react";
import Icone from "./Icone.jsx";
import { dataBR, numero } from "../format.js";

const GRUPOS = [
  { chave: "atrasadas", titulo: "Entrega atrasada", classe: "neg" },
  { chave: "hoje", titulo: "Entrega hoje", classe: "neg" },
  { chave: "amanha", titulo: "Entrega amanhã", classe: "atencao" },
];

// Sininho no topo: mostra quantas entregas pedem atenção e lista ao clicar
export function Sino({ avisos, aoVer }) {
  const [aberto, setAberto] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!aberto) return undefined;
    const fechar = (e) => {
      const fora = e.type === "mousedown" && !ref.current?.contains(e.target);
      if (fora || (e.type === "keydown" && e.key === "Escape"))
        setAberto(false);
    };
    document.addEventListener("mousedown", fechar);
    document.addEventListener("keydown", fechar);
    return () => {
      document.removeEventListener("mousedown", fechar);
      document.removeEventListener("keydown", fechar);
    };
  }, [aberto]);

  return (
    <div className="sino" ref={ref}>
      <button
        className="icone-btn"
        onClick={() => setAberto(!aberto)}
        aria-expanded={aberto}
        aria-label={`Avisos de entrega: ${avisos.total}`}
        title="Avisos de entrega"
      >
        <Icone nome="sino" size={22} />
        {avisos.total > 0 && (
          <span className="sino-contagem">{avisos.total}</span>
        )}
      </button>
      {aberto && (
        <div
          className="sino-painel"
          role="dialog"
          aria-label="Avisos de entrega"
        >
          <h3>Avisos de entrega</h3>
          {avisos.total === 0 && (
            <p className="nota">
              Nenhuma entrega para hoje ou amanhã, e nada atrasado.
            </p>
          )}
          {GRUPOS.filter((g) => avisos[g.chave].length).map((g) => (
            <div key={g.chave}>
              <h4 className={g.classe}>
                {g.titulo} ({avisos[g.chave].length})
              </h4>
              {avisos[g.chave].map((o) => (
                <button
                  key={o.id}
                  className="aviso-item"
                  onClick={() => {
                    setAberto(false);
                    aoVer(o);
                  }}
                >
                  {numero(o.id)} {o.nome_cliente}
                  <small>
                    Previsto para {dataBR(o.previsao_entrega)}
                    {o.tecido ? ` • ${o.tecido}` : ""}
                  </small>
                </button>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function Linha({ titulo, lista, aoVer }) {
  if (!lista.length) return null;
  const mostrar = lista.slice(0, 4);
  return (
    <p>
      <strong>{titulo}:</strong>{" "}
      {mostrar.map((o, i) => (
        <span key={o.id}>
          <button className="link" onClick={() => aoVer(o)}>
            {o.nome_cliente} ({numero(o.id)})
          </button>
          {i < mostrar.length - 1 ? ", " : ""}
        </span>
      ))}
      {lista.length > 4 && ` e mais ${lista.length - 4}`}
    </p>
  );
}

// Faixa de destaque no Dashboard
export function Faixa({ avisos, aoVer }) {
  if (!avisos.total) return null;
  return (
    <section className="faixa" role="status">
      <Icone nome="sino" size={22} />
      <div>
        <Linha
          titulo="Entrega atrasada"
          lista={avisos.atrasadas}
          aoVer={aoVer}
        />
        <Linha titulo="Entrega hoje" lista={avisos.hoje} aoVer={aoVer} />
        <Linha titulo="Entrega amanhã" lista={avisos.amanha} aoVer={aoVer} />
      </div>
    </section>
  );
}
