const express = require('express');
const { um, exec, lote } = require('../db');
const rota = require('../async');
const { hoje, arred, listarOrcamentos, buscarOrcamento } = require('../services');
const { registrar } = require('../auditoria');

const router = express.Router();
const DATA = /^\d{4}-\d{2}-\d{2}$/;
const texto = (v) => String(v ?? '').trim();
const reais = (n) => `R$ ${n.toFixed(2).replace('.', ',')}`;
const rotulo = (o) => `#${String(o.id).padStart(3, '0')} ${o.nome_cliente}`;

function lerCorpo(b) {
  const erros = [];
  const nome = texto(b.nome_cliente);
  const valor = Number(b.valor_orcamento);
  const custo = Number(b.custo || 0);
  const previsao = texto(b.previsao_entrega) || null;

  if (!nome) erros.push('Informe o nome do cliente.');
  if (!(valor > 0)) erros.push('O valor do orçamento deve ser maior que zero.');
  if (!(custo >= 0)) erros.push('O custo não pode ser negativo.');
  if (previsao && !DATA.test(previsao)) erros.push('Data de previsão inválida.');

  return {
    erros,
    dados: {
      nome_cliente: nome,
      telefone_cliente: texto(b.telefone_cliente),
      tecido: texto(b.tecido),
      modelo_tecido: texto(b.modelo_tecido),
      valor_orcamento: arred(valor),
      custo: arred(custo),
      previsao_entrega: previsao,
      anotacoes: texto(b.anotacoes),
    },
  };
}

router.get('/', rota(async (req, res) => res.json(await listarOrcamentos())));

router.post(
  '/',
  rota(async (req, res) => {
    const { erros, dados } = lerCorpo(req.body);
    if (erros.length) return res.status(400).json({ erro: erros[0] });
    const r = await exec(
      `INSERT INTO orcamentos (nome_cliente, telefone_cliente, tecido, modelo_tecido, valor_orcamento, custo, previsao_entrega, anotacoes, criado_em)
       VALUES (@nome_cliente, @telefone_cliente, @tecido, @modelo_tecido, @valor_orcamento, @custo, @previsao_entrega, @anotacoes, @criado_em)`,
      { ...dados, criado_em: hoje() }
    );
    const novo = await buscarOrcamento(r.id);
    await registrar(req, 'orcamento_criado', `${rotulo(novo)} (${reais(novo.valor_orcamento)})`);
    res.status(201).json(novo);
  })
);

router.put(
  '/:id',
  rota(async (req, res) => {
    const id = Number(req.params.id);
    if (!(await buscarOrcamento(id))) return res.status(404).json({ erro: 'Orçamento não encontrado.' });
    const { erros, dados } = lerCorpo(req.body);
    if (erros.length) return res.status(400).json({ erro: erros[0] });
    await exec(
      `UPDATE orcamentos SET nome_cliente=@nome_cliente, telefone_cliente=@telefone_cliente, tecido=@tecido, modelo_tecido=@modelo_tecido,
       valor_orcamento=@valor_orcamento, custo=@custo, previsao_entrega=@previsao_entrega, anotacoes=@anotacoes WHERE id=@id`,
      { ...dados, id }
    );
    const o = await buscarOrcamento(id);
    await registrar(req, 'orcamento_editado', `${rotulo(o)} (${reais(o.valor_orcamento)})`);
    res.json(o);
  })
);

router.delete(
  '/pagamentos/:id',
  rota(async (req, res) => {
    const pag = await um('SELECT * FROM pagamentos WHERE id = ?', [Number(req.params.id)]);
    if (!pag) return res.status(404).json({ erro: 'Pagamento não encontrado.' });
    await exec('DELETE FROM pagamentos WHERE id = ?', [pag.id]);
    const o = await buscarOrcamento(pag.orcamento_id);
    await registrar(req, 'pagamento_excluido', `${rotulo(o)} (${reais(pag.valor)})`);
    res.json(o);
  })
);

router.delete(
  '/:id',
  rota(async (req, res) => {
    const o = await buscarOrcamento(Number(req.params.id));
    if (!o) return res.status(404).json({ erro: 'Orçamento não encontrado.' });
    await lote([
      { sql: 'DELETE FROM pagamentos WHERE orcamento_id = ?', args: [o.id] },
      { sql: 'DELETE FROM orcamentos WHERE id = ?', args: [o.id] },
    ]);
    await registrar(req, 'orcamento_excluido', `${rotulo(o)} (${reais(o.valor_orcamento)})`);
    res.status(204).end();
  })
);

router.patch(
  '/:id/entrega',
  rota(async (req, res) => {
    const o = await buscarOrcamento(Number(req.params.id));
    if (!o) return res.status(404).json({ erro: 'Orçamento não encontrado.' });
    const concluida = o.entrega_concluida ? 0 : 1;
    await exec('UPDATE orcamentos SET entrega_concluida = ?, entregue_em = ? WHERE id = ?', [
      concluida,
      concluida ? hoje() : null,
      o.id,
    ]);
    await registrar(req, 'entrega_alterada', `${rotulo(o)}: ${concluida ? 'entregue' : 'reaberta'}`);
    res.json(await buscarOrcamento(o.id));
  })
);

router.post(
  '/:id/pagamentos',
  rota(async (req, res) => {
    const o = await buscarOrcamento(Number(req.params.id));
    if (!o) return res.status(404).json({ erro: 'Orçamento não encontrado.' });
    const valor = arred(Number(req.body.valor));
    if (!(valor > 0)) return res.status(400).json({ erro: 'Informe um valor de pagamento maior que zero.' });
    if (valor > o.valor_pendente + 0.001) {
      return res.status(400).json({ erro: `O valor é maior que o pendente (${reais(o.valor_pendente)}).` });
    }
    const data = DATA.test(texto(req.body.data)) ? texto(req.body.data) : hoje();
    await exec('INSERT INTO pagamentos (orcamento_id, valor, forma, data) VALUES (?, ?, ?, ?)', [
      o.id,
      valor,
      texto(req.body.forma),
      data,
    ]);
    await registrar(req, 'pagamento_registrado', `${rotulo(o)} (${reais(valor)})`);
    res.status(201).json(await buscarOrcamento(o.id));
  })
);

module.exports = router;
