import { useEffect } from 'react';
import Icone from './Icone.jsx';

export default function Modal({ titulo, aoFechar, children }) {
  useEffect(() => {
    const f = (e) => e.key === 'Escape' && aoFechar();
    window.addEventListener('keydown', f);
    return () => window.removeEventListener('keydown', f);
  }, [aoFechar]);

  return (
    <div className="modal-fundo" onMouseDown={(e) => e.target === e.currentTarget && aoFechar()}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={titulo}>
        <header className="card-topo">
          <h2>{titulo}</h2>
          <button className="icone-btn claro" onClick={aoFechar} aria-label="Fechar">
            <Icone nome="x" />
          </button>
        </header>
        <div className="modal-corpo">{children}</div>
      </div>
    </div>
  );
}
