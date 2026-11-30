import { useState } from 'react';
import Modal from './Modal.jsx';
import { api } from '../api.js';

const CAMPOS = ['nome_cliente', 'telefone_cliente', 'tecido', 'modelo_tecido', 'valor_orcamento', 'custo', 'previsao_entrega', 'anotacoes'];
const VAZIO = { nome_cliente: '', telefone_cliente: '', tecido: '', modelo_tecido: '', valor_orcamento: '', custo: '', previsao_entrega: '', anotacoes: '', entrada: '' };

export default function OrcamentoForm({ orcamento, aoFechar, aoSalvar }) {
  const editando = !!orcamento;
  const [d, setD] = useState(
    editando
      ? { ...VAZIO, ...Object.fromEntries(CAMPOS.map((c) => [c, orcamento[c] ?? ''])), custo: orcamento.custo || '' }
      : VAZIO
  );
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);
  const mudar = (campo) => (e) => setD({ ...d, [campo]: e.target.value });

  async function enviar(e) {
    e.preventDefault();
    setErro('');
    if (!editando && Number(d.entrada) > Number(d.valor_orcamento)) {
      return setErro('A entrada não pode ser maior que o valor do orçamento.');
    }
    setSalvando(true);
    try {
      const corpo = Object.fromEntries(CAMPOS.map((c) => [c, d[c]]));
      if (editando) {
        await api.atualizar(orcamento.id, corpo);
      } else {
        const novo = await api.criar(corpo);
        if (Number(d.entrada) > 0) await api.pagar(novo.id, { valor: Number(d.entrada), forma: 'Entrada' });
      }
      await aoSalvar();
    } catch (err) {
      setErro(err.message);
      setSalvando(false);
    }
  }

  return (
    <Modal titulo={editando ? 'Editar orçamento' : 'Novo orçamento'} aoFechar={aoFechar}>
      <form onSubmit={enviar} className="grade-form">
        <label>Nome do cliente
          <input value={d.nome_cliente} onChange={mudar('nome_cliente')} required autoFocus />
        </label>
        <label>Telefone do cliente
          <input value={d.telefone_cliente} onChange={mudar('telefone_cliente')} inputMode="tel" placeholder="(79) 99999-9999" />
        </label>
        <label>Tecido
          <input value={d.tecido} onChange={mudar('tecido')} placeholder="Ex.: Linho" />
        </label>
        <label>Modelo do tecido
          <input value={d.modelo_tecido} onChange={mudar('modelo_tecido')} placeholder="Ex.: Social" />
        </label>
        <label>Valor do orçamento (R$)
          <input type="number" step="0.01" min="0.01" value={d.valor_orcamento} onChange={mudar('valor_orcamento')} required />
        </label>
        <label>Custo (R$)
          <input type="number" step="0.01" min="0" value={d.custo} onChange={mudar('custo')} placeholder="Tecido, mão de obra..." />
        </label>
        <label>Previsão de entrega
          <input type="date" value={d.previsao_entrega} onChange={mudar('previsao_entrega')} />
        </label>
        {!editando && (
          <label>Entrada paga (R$, opcional)
            <input type="number" step="0.01" min="0" value={d.entrada} onChange={mudar('entrada')} />
          </label>
        )}
        <label className="largo">Anotações
          <textarea rows="3" value={d.anotacoes} onChange={mudar('anotacoes')} />
        </label>
        {erro && <p className="erro largo" role="alert">{erro}</p>}
        <div className="rodape-modal largo">
          <button type="button" className="btn sec" onClick={aoFechar}>Cancelar</button>
          <button className="btn" disabled={salvando}>{salvando ? 'Salvando…' : 'Salvar orçamento'}</button>
        </div>
      </form>
    </Modal>
  );
}
