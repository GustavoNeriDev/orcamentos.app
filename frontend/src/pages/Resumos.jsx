import Icone from '../components/Icone.jsx';
import { brl } from '../format.js';

// Agrupa os orçamentos por cliente ou por tecido (sem diferenciar maiúsculas/minúsculas)
function agrupar(orcamentos, chave) {
  const mapa = new Map();
  for (const o of orcamentos) {
    const nome = chave(o).trim();
    if (!nome) continue;
    const id = nome.toLowerCase();
    const g = mapa.get(id) || { nome, telefone: '', qtd: 0, total: 0, pago: 0, pendente: 0, modelos: new Set() };
    g.qtd += 1;
    g.total += o.valor_orcamento;
    g.pago += o.total_pago;
    g.pendente += o.valor_pendente;
    if (!g.telefone) g.telefone = o.telefone_cliente;
    if (o.modelo_tecido) g.modelos.add(o.modelo_tecido);
    mapa.set(id, g);
  }
  return [...mapa.values()].sort((a, b) => b.total - a.total);
}

export function Clientes({ orcamentos }) {
  const lista = agrupar(orcamentos, (o) => o.nome_cliente);
  return (
    <section className="card">
      <header className="card-topo"><Icone nome="pessoas" /><h2>Clientes</h2></header>
      {!lista.length ? <p className="vazio">Os clientes aparecem aqui conforme você registra orçamentos.</p> : (
        <div className="tabela-wrap">
          <table>
            <thead><tr><th>Cliente</th><th>Telefone</th><th>Orçamentos</th><th>Total orçado</th><th>Pago</th><th>Pendente</th></tr></thead>
            <tbody>
              {lista.map((c) => (
                <tr key={c.nome}>
                  <td>{c.nome}</td><td>{c.telefone || '—'}</td><td>{c.qtd}</td><td>{brl(c.total)}</td>
                  <td className={c.pago > 0 ? 'pos' : 'zero'}>{brl(c.pago)}</td>
                  <td className={c.pendente > 0 ? 'neg' : 'zero'}>{brl(c.pendente)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export function Tecidos({ orcamentos }) {
  const lista = agrupar(orcamentos, (o) => o.tecido);
  return (
    <section className="card">
      <header className="card-topo"><Icone nome="camadas" /><h2>Tecidos</h2></header>
      {!lista.length ? <p className="vazio">Os tecidos aparecem aqui conforme você os informa nos orçamentos.</p> : (
        <div className="tabela-wrap">
          <table>
            <thead><tr><th>Tecido</th><th>Modelos</th><th>Orçamentos</th><th>Total orçado</th></tr></thead>
            <tbody>
              {lista.map((t) => (
                <tr key={t.nome}>
                  <td>{t.nome}</td><td>{[...t.modelos].join(', ') || '—'}</td><td>{t.qtd}</td><td>{brl(t.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
