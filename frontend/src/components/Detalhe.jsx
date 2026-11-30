import { useEffect, useState } from 'react';
import Modal from './Modal.jsx';
import Icone from './Icone.jsx';
import { brl, dataBR, numero, hojeISO, atrasado } from '../format.js';

const FORMAS = ['Pix', 'Dinheiro', 'Cartão', 'Transferência'];
const ROTULO_PAGTO = { pendente: 'Valor pendente', parcial: 'Pagamento parcial', pago: 'Valor pago' };

export default function Detalhe({ o, aoFechar, aoPagar, aoExcluirPagamento, aoAlternarEntrega, aoEditar }) {
  const [valor, setValor] = useState(String(o.valor_pendente));
  const [forma, setForma] = useState('Pix');
  const [data, setData] = useState(hojeISO());

  // depois de um pagamento, sugere o que ainda falta pagar
  useEffect(() => {
    setValor(String(o.valor_pendente));
  }, [o.valor_pendente]);

  const enviar = (e) => {
    e.preventDefault();
    aoPagar(o.id, { valor: Number(valor), forma, data });
  };

  return (
    <Modal titulo={`Orçamento ${numero(o.id)}`} aoFechar={aoFechar}>
      <div className="info">
        <div><small>Cliente</small><strong>{o.nome_cliente}</strong></div>
        <div><small>Telefone</small><strong>{o.telefone_cliente || '—'}</strong></div>
        <div><small>Tecido</small><strong>{o.tecido || '—'}</strong></div>
        <div><small>Modelo</small><strong>{o.modelo_tecido || '—'}</strong></div>
        <div>
          <small>Previsão de entrega</small>
          <strong className={atrasado(o) ? 'neg' : ''}>{dataBR(o.previsao_entrega)}{atrasado(o) ? ' (atrasada)' : ''}</strong>
        </div>
        <div>
          <small>Entrega</small>
          <strong>{o.entrega_concluida ? `Concluída em ${dataBR(o.entregue_em)}` : 'Pendente'}</strong>
        </div>
      </div>

      <div className="info valores">
        <div><small>Valor do orçamento</small><strong>{brl(o.valor_orcamento)}</strong></div>
        <div><small>Pago</small><strong className={o.total_pago > 0 ? 'pos' : 'zero'}>{brl(o.total_pago)}</strong></div>
        <div>
          <small>{ROTULO_PAGTO[o.status_pagamento]}</small>
          <strong className={o.valor_pendente > 0 ? 'neg' : 'pos'}>{o.valor_pendente > 0 ? brl(o.valor_pendente) : 'Quitado'}</strong>
        </div>
        <div><small>Lucro previsto</small><strong className={o.lucro >= 0 ? 'pos' : 'neg'}>{brl(o.lucro)}</strong></div>
      </div>

      {o.anotacoes && <p className="anotacao">{o.anotacoes}</p>}

      <section>
        <h3>Pagamentos</h3>
        {o.pagamentos.length === 0 ? (
          <p className="nota">Nenhum pagamento registrado.</p>
        ) : (
          <ul className="pagamentos">
            {o.pagamentos.map((p) => (
              <li key={p.id}>
                <span>{dataBR(p.data)} {p.forma && `• ${p.forma}`}</span>
                <strong className="pos">{brl(p.valor)}</strong>
                <button className="icone-btn perigo" onClick={() => aoExcluirPagamento(p.id)} aria-label="Excluir pagamento">
                  <Icone nome="lixeira" size={16} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {o.valor_pendente > 0 && (
        <form onSubmit={enviar} className="form-pagto">
          <label>Valor (R$)
            <input type="number" step="0.01" min="0.01" max={o.valor_pendente} value={valor} onChange={(e) => setValor(e.target.value)} required />
          </label>
          <label>Forma
            <select value={forma} onChange={(e) => setForma(e.target.value)}>
              {FORMAS.map((f) => <option key={f}>{f}</option>)}
            </select>
          </label>
          <label>Data
            <input type="date" value={data} onChange={(e) => setData(e.target.value)} required />
          </label>
          <button className="btn"><Icone nome="cifrao" size={18} /> Registrar pagamento</button>
        </form>
      )}

      <div className="rodape-modal">
        <button className="btn sec" onClick={() => aoAlternarEntrega(o)}>
          {o.entrega_concluida ? 'Reabrir entrega' : 'Marcar como entregue'}
        </button>
        <button className="btn sec" onClick={() => aoEditar(o)}>Editar dados</button>
        <button className="btn" onClick={aoFechar}>Fechar</button>
      </div>
    </Modal>
  );
}
