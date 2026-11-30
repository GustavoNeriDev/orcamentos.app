import { useMemo, useState } from 'react';
import Icone from '../components/Icone.jsx';
import TabelaOrcamentos from '../components/TabelaOrcamentos.jsx';

export default function Orcamentos({ orcamentos, acoes, aoNovo }) {
  const [busca, setBusca] = useState('');
  const [entrega, setEntrega] = useState('todas');
  const [pagto, setPagto] = useState('todos');

  const lista = useMemo(() => {
    const q = busca.trim().toLowerCase();
    return orcamentos.filter((o) => {
      if (q && !`${o.nome_cliente} ${o.telefone_cliente} ${o.tecido} ${o.modelo_tecido}`.toLowerCase().includes(q)) return false;
      if (entrega === 'pendentes' && o.entrega_concluida) return false;
      if (entrega === 'entregues' && !o.entrega_concluida) return false;
      if (pagto !== 'todos' && o.status_pagamento !== pagto) return false;
      return true;
    });
  }, [orcamentos, busca, entrega, pagto]);

  return (
    <section className="card">
      <header className="card-topo">
        <Icone nome="lista" /><h2>Meus orçamentos</h2>
        <button className="btn" onClick={aoNovo}><Icone nome="mais" size={18} /> Novo orçamento</button>
      </header>
      <div className="filtros">
        <input type="search" placeholder="Buscar por cliente, telefone, tecido ou modelo" value={busca} onChange={(e) => setBusca(e.target.value)} aria-label="Buscar" />
        <select value={entrega} onChange={(e) => setEntrega(e.target.value)} aria-label="Filtrar por entrega">
          <option value="todas">Todas as entregas</option>
          <option value="pendentes">Entrega pendente</option>
          <option value="entregues">Entregues</option>
        </select>
        <select value={pagto} onChange={(e) => setPagto(e.target.value)} aria-label="Filtrar por pagamento">
          <option value="todos">Todos os pagamentos</option>
          <option value="pendente">Nada pago</option>
          <option value="parcial">Pago em parte</option>
          <option value="pago">Quitados</option>
        </select>
      </div>
      <TabelaOrcamentos lista={lista} acoes={acoes} />
    </section>
  );
}
