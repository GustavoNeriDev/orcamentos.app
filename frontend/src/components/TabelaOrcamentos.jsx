import Icone from './Icone.jsx';
import { brl, dataBR, numero, atrasado } from '../format.js';

export default function TabelaOrcamentos({ lista, acoes }) {
  if (!lista.length) {
    return <p className="vazio">Nenhum orçamento por aqui ainda. Clique em “Novo orçamento” para registrar o primeiro.</p>;
  }
  return (
    <div className="tabela-wrap">
      <table>
        <thead>
          <tr>
            <th>N°</th><th>Cliente</th><th>Telefone</th><th>Tecido</th><th>Modelo</th>
            <th>Valor do orçamento</th><th>Pago</th><th>Pendente</th><th>Entrega</th><th>Status</th><th>Ações</th>
          </tr>
        </thead>
        <tbody>
          {lista.map((o) => (
            <tr key={o.id}>
              <td>{numero(o.id)}</td>
              <td>{o.nome_cliente}</td>
              <td>{o.telefone_cliente || '—'}</td>
              <td>{o.tecido || '—'}</td>
              <td>{o.modelo_tecido || '—'}</td>
              <td>{brl(o.valor_orcamento)}</td>
              <td className={o.total_pago > 0 ? 'pos' : 'zero'}>{brl(o.total_pago)}</td>
              <td className={o.valor_pendente > 0 ? 'neg' : 'zero'}>{brl(o.valor_pendente)}</td>
              <td className={atrasado(o) ? 'neg' : ''} title={atrasado(o) ? 'Entrega atrasada' : undefined}>
                {dataBR(o.previsao_entrega)}
              </td>
              <td>
                <button
                  className={`pill ${o.entrega_concluida ? 'ok' : 'aviso'}`}
                  onClick={() => acoes.alternarEntrega(o)}
                  title="Clique para marcar como entregue ou pendente"
                >
                  {o.entrega_concluida ? 'Entregue' : 'Pendente'}
                </button>
              </td>
              <td>
                <div className="acoes">
                  <button className="icone-btn" onClick={() => acoes.ver(o)} aria-label={`Ver orçamento ${numero(o.id)}`}><Icone nome="olho" size={18} /></button>
                  <button className="icone-btn" onClick={() => acoes.editar(o)} aria-label={`Editar orçamento ${numero(o.id)}`}><Icone nome="lapis" size={18} /></button>
                  <button className="icone-btn perigo" onClick={() => acoes.excluir(o)} aria-label={`Excluir orçamento ${numero(o.id)}`}><Icone nome="lixeira" size={18} /></button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
