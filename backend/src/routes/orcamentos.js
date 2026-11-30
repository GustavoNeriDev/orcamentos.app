const express = require("express");
const db = require("../db");
const {
  hoje,
  arred,
  listarOrcamentos,
  buscarOrcamento,
} = require("../services");
const { registrar } = require("../auditoria");

const router = express.Router();
const DATA = /^\d{4}-\d{2}-\d{2}$/;
const texto = (v) => String(v ?? "").trim();
const reais = (n) => `R$ ${n.toFixed(2).replace(".", ",")}`;
const rotulo = (o) => `#${String(o.id).padStart(3, "0")} ${o.nome_cliente}`;

function lerCorpo(b) {
  const erros = [];
  const nome = texto(b.nome_cliente);
  const valor = Number(b.valor_orcamento);
  const custo = Number(b.custo || 0);
  const previsao = texto(b.previsao_entrega) || null;

  if (!nome) erros.push("Informe o nome do cliente.");
  if (!(valor > 0)) erros.push("O valor do orçamento deve ser maior que zero.");
  if (!(custo >= 0)) erros.push("O custo não pode ser negativo.");
  if (previsao && !DATA.test(previsao))
    erros.push("Data de previsão inválida.");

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

router.get("/", (req, res) => res.json(listarOrcamentos()));

router.post("/", (req, res) => {
  const { erros, dados } = lerCorpo(req.body);
  if (erros.length) return res.status(400).json({ erro: erros[0] });
  const r = db
    .prepare(
      `INSERT INTO orcamentos (nome_cliente, telefone_cliente, tecido, modelo_tecido, valor_orcamento, custo, previsao_entrega, anotacoes, criado_em)
       VALUES (@nome_cliente, @telefone_cliente, @tecido, @modelo_tecido, @valor_orcamento, @custo, @previsao_entrega, @anotacoes, @criado_em)`,
    )
    .run({ ...dados, criado_em: hoje() });
  const novo = buscarOrcamento(r.lastInsertRowid);
  registrar(
    req,
    "orcamento_criado",
    `${rotulo(novo)} (${reais(novo.valor_orcamento)})`,
  );
  res.status(201).json(novo);
});

router.put("/:id", (req, res) => {
  const id = Number(req.params.id);
  if (!buscarOrcamento(id))
    return res.status(404).json({ erro: "Orçamento não encontrado." });
  const { erros, dados } = lerCorpo(req.body);
  if (erros.length) return res.status(400).json({ erro: erros[0] });
  db.prepare(
    `UPDATE orcamentos SET nome_cliente=@nome_cliente, telefone_cliente=@telefone_cliente, tecido=@tecido, modelo_tecido=@modelo_tecido,
     valor_orcamento=@valor_orcamento, custo=@custo, previsao_entrega=@previsao_entrega, anotacoes=@anotacoes WHERE id=@id`,
  ).run({ ...dados, id });
  const o = buscarOrcamento(id);
  registrar(
    req,
    "orcamento_editado",
    `${rotulo(o)} (${reais(o.valor_orcamento)})`,
  );
  res.json(o);
});

router.delete("/pagamentos/:id", (req, res) => {
  const pag = db
    .prepare("SELECT * FROM pagamentos WHERE id = ?")
    .get(Number(req.params.id));
  if (!pag) return res.status(404).json({ erro: "Pagamento não encontrado." });
  db.prepare("DELETE FROM pagamentos WHERE id = ?").run(pag.id);
  const o = buscarOrcamento(pag.orcamento_id);
  registrar(req, "pagamento_excluido", `${rotulo(o)} (${reais(pag.valor)})`);
  res.json(o);
});

router.delete("/:id", (req, res) => {
  const o = buscarOrcamento(Number(req.params.id));
  if (!o) return res.status(404).json({ erro: "Orçamento não encontrado." });
  db.prepare("DELETE FROM orcamentos WHERE id = ?").run(o.id);
  registrar(
    req,
    "orcamento_excluido",
    `${rotulo(o)} (${reais(o.valor_orcamento)})`,
  );
  res.status(204).end();
});

router.patch("/:id/entrega", (req, res) => {
  const o = buscarOrcamento(Number(req.params.id));
  if (!o) return res.status(404).json({ erro: "Orçamento não encontrado." });
  const concluida = o.entrega_concluida ? 0 : 1;
  db.prepare(
    "UPDATE orcamentos SET entrega_concluida = ?, entregue_em = ? WHERE id = ?",
  ).run(concluida, concluida ? hoje() : null, o.id);
  registrar(
    req,
    "entrega_alterada",
    `${rotulo(o)}: ${concluida ? "entregue" : "reaberta"}`,
  );
  res.json(buscarOrcamento(o.id));
});

router.post("/:id/pagamentos", (req, res) => {
  const o = buscarOrcamento(Number(req.params.id));
  if (!o) return res.status(404).json({ erro: "Orçamento não encontrado." });
  const valor = arred(Number(req.body.valor));
  if (!(valor > 0))
    return res
      .status(400)
      .json({ erro: "Informe um valor de pagamento maior que zero." });
  if (valor > o.valor_pendente + 0.001) {
    return res.status(400).json({
      erro: `O valor é maior que o pendente (${reais(o.valor_pendente)}).`,
    });
  }
  const data = DATA.test(texto(req.body.data)) ? texto(req.body.data) : hoje();
  db.prepare(
    "INSERT INTO pagamentos (orcamento_id, valor, forma, data) VALUES (?, ?, ?, ?)",
  ).run(o.id, valor, texto(req.body.forma), data);
  registrar(req, "pagamento_registrado", `${rotulo(o)} (${reais(valor)})`);
  res.status(201).json(buscarOrcamento(o.id));
});

module.exports = router;
