const { todos, um } = require('./db');

// Datas em YYYY-MM-DD no fuso do servidor
const hoje = () => new Date().toLocaleDateString('sv-SE');
const arred = (n) => Math.round(n * 100) / 100;

function montar(o, pagamentos) {
  const total_pago = arred(pagamentos.reduce((s, p) => s + p.valor, 0));
  const valor_pendente = Math.max(0, arred(o.valor_orcamento - total_pago));
  const status_pagamento = total_pago <= 0 ? 'pendente' : valor_pendente === 0 ? 'pago' : 'parcial';
  // pagamentos vêm ordenados por data, então o último é o mais recente
  const quitado_em = status_pagamento === 'pago' ? pagamentos[pagamentos.length - 1].data : null;
  return {
    ...o,
    entrega_concluida: !!o.entrega_concluida,
    total_pago,
    valor_pendente,
    status_pagamento,
    quitado_em,
    lucro: arred(o.valor_orcamento - o.custo),
    pagamentos,
  };
}

async function listarOrcamentos() {
  const [orcs, pags] = await Promise.all([
    todos('SELECT * FROM orcamentos ORDER BY id DESC'),
    todos('SELECT * FROM pagamentos ORDER BY data, id'),
  ]);
  const porOrc = {};
  for (const p of pags) (porOrc[p.orcamento_id] ||= []).push(p);
  return orcs.map((o) => montar(o, porOrc[o.id] || []));
}

async function buscarOrcamento(id) {
  if (!Number.isInteger(id)) return null;
  const o = await um('SELECT * FROM orcamentos WHERE id = ?', [id]);
  if (!o) return null;
  const pags = await todos('SELECT * FROM pagamentos WHERE orcamento_id = ? ORDER BY data, id', [id]);
  return montar(o, pags);
}

// 0 = mês atual, 1 = mês anterior... (formato YYYY-MM)
function chaveMes(atras) {
  const d = new Date();
  d.setDate(1);
  d.setMonth(d.getMonth() - atras);
  return d.toLocaleDateString('sv-SE').slice(0, 7);
}

const variacao = (atual, anterior) => (anterior === 0 ? null : Math.round(((atual - anterior) / anterior) * 100));

async function dashboard() {
  const lista = await listarOrcamentos();
  const atual = chaveMes(0);
  const anterior = chaveMes(1);
  const noMes = (data, mes) => !!data && data.slice(0, 7) === mes;
  const inicioMes = `${atual}-01`;

  const criados = [atual, anterior].map((m) => lista.filter((o) => noMes(o.criado_em, m)).length);
  const entregues = [atual, anterior].map((m) => lista.filter((o) => noMes(o.entregue_em, m)).length);
  const pendentesAgora = lista.filter((o) => !o.entrega_concluida).length;
  // pendentes no fim do mês passado: já existia e ainda não tinha sido entregue
  const pendentesAntes = lista.filter(
    (o) => o.criado_em < inicioMes && (!o.entregue_em || o.entregue_em >= inicioMes)
  ).length;

  // Lucro e despesas contam quando o orçamento é quitado (totalmente pago), no mês da última parcela
  const lucroMes = {};
  const despesaMes = {};
  for (const o of lista) {
    if (!o.quitado_em) continue;
    const m = o.quitado_em.slice(0, 7);
    lucroMes[m] = (lucroMes[m] || 0) + o.lucro;
    despesaMes[m] = (despesaMes[m] || 0) + o.custo;
  }

  const lucro = arred(lucroMes[atual] || 0);
  const lucroAnterior = arred(lucroMes[anterior] || 0);
  const despesas = arred(despesaMes[atual] || 0);
  const total = arred(lucro + despesas);

  return {
    mes: atual,
    total_orcamentos: { valor: criados[0], variacao: variacao(criados[0], criados[1]) },
    entregues: { valor: entregues[0], variacao: variacao(entregues[0], entregues[1]) },
    pendentes_entrega: { valor: pendentesAgora, variacao: variacao(pendentesAgora, pendentesAntes) },
    lucro_mes: {
      valor: lucro,
      variacao: lucroAnterior === 0 ? null : Math.round(((lucro - lucroAnterior) / Math.abs(lucroAnterior)) * 100),
    },
    resumo: {
      lucro,
      despesas,
      total,
      percentual_lucro: total > 0 ? Math.round((lucro / total) * 100) : 0,
      a_receber: arred(lista.reduce((s, o) => s + o.valor_pendente, 0)),
    },
    serie_lucro: [5, 4, 3, 2, 1, 0].map((i) => {
      const mes = chaveMes(i);
      return { mes, lucro: arred(lucroMes[mes] || 0) };
    }),
  };
}

module.exports = { hoje, arred, listarOrcamentos, buscarOrcamento, dashboard };
