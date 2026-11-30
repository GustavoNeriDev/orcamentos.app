import Icone from '../components/Icone.jsx';
import TabelaOrcamentos from '../components/TabelaOrcamentos.jsx';
import { brl, mesLabel, sinal } from '../format.js';

function Variacao({ v }) {
  if (v === null) return <span className="variacao zero">sem comparação com o mês anterior</span>;
  return (
    <span className={`variacao ${sinal(v)}`}>
      {v !== 0 && <Icone nome={v > 0 ? 'cima' : 'baixo'} size={14} />}
      {v > 0 ? '+' : ''}{v}% vs. mês anterior
    </span>
  );
}

function Kpi({ icone, titulo, valor, classe = '', variacao }) {
  return (
    <div className="kpi">
      <span className="kpi-icone"><Icone nome={icone} size={28} /></span>
      <div>
        <span className="kpi-titulo">{titulo}</span>
        <strong className={`kpi-valor ${classe}`}>{valor}</strong>
        <Variacao v={variacao} />
      </div>
    </div>
  );
}

// arredonda o topo do gráfico para um número "redondo" (1, 2, 2.5, 5 ou 10 vezes uma potência de 10)
function escala(n) {
  if (n <= 0) return 1000;
  const p = 10 ** Math.floor(Math.log10(n));
  const f = n / p;
  return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * p;
}
const curto = (n) => (Math.abs(n) >= 1000 ? `R$ ${(n / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}k` : `R$ ${Math.round(n)}`);

function GraficoLucro({ serie }) {
  const L = 640, A = 260, m = { e: 64, d: 16, t: 16, b: 32 };
  const vals = serie.map((s) => s.lucro);
  const max = escala(Math.max(0, ...vals));
  const min = Math.min(0, ...vals) < 0 ? -escala(-Math.min(0, ...vals)) : 0;
  const x = (i) => m.e + (i * (L - m.e - m.d)) / (serie.length - 1);
  const y = (v) => m.t + ((max - v) * (A - m.t - m.b)) / (max - min);
  const ticks = [0, 1, 2, 3, 4].map((i) => min + ((max - min) * i) / 4);
  const pontos = serie.map((s, i) => `${x(i)},${y(s.lucro)}`).join(' ');

  return (
    <svg viewBox={`0 0 ${L} ${A}`} className="grafico" role="img" aria-label="Evolução do lucro nos últimos 6 meses">
      {ticks.map((t) => (
        <g key={t}>
          <line x1={m.e} x2={L - m.d} y1={y(t)} y2={y(t)} className="grade" />
          <text x={m.e - 8} y={y(t) + 4} textAnchor="end" className="eixo">{curto(t)}</text>
        </g>
      ))}
      <polygon points={`${x(0)},${y(0)} ${pontos} ${x(serie.length - 1)},${y(0)}`} className="area" />
      <polyline points={pontos} className="linha" fill="none" />
      {serie.map((s, i) => (
        <g key={s.mes}>
          <circle cx={x(i)} cy={y(s.lucro)} r="5" className={`ponto ${sinal(s.lucro)}`}>
            <title>{mesLabel(s.mes)}: {brl(s.lucro)}</title>
          </circle>
          <text x={x(i)} y={A - 8} textAnchor="middle" className="eixo">{mesLabel(s.mes)}</text>
        </g>
      ))}
    </svg>
  );
}

function Resumo({ resumo }) {
  const r = 70;
  const c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(100, resumo.percentual_lucro));
  return (
    <div className="resumo">
      <svg viewBox="0 0 200 200" className="rosca" role="img" aria-label={`O lucro representa ${resumo.percentual_lucro}% do total`}>
        <circle cx="100" cy="100" r={r} className="rosca-fundo" />
        <circle cx="100" cy="100" r={r} className="rosca-valor" strokeDasharray={`${(c * pct) / 100} ${c}`} transform="rotate(-90 100 100)" />
        <text x="100" y="106" textAnchor="middle" className="rosca-pct">{resumo.percentual_lucro}%</text>
        <text x="100" y="128" textAnchor="middle" className="eixo">Lucro</text>
      </svg>
      <dl>
        <div className="linha-resumo"><dt><i className="bolinha bg-pos" />Lucro</dt><dd className={sinal(resumo.lucro)}>{brl(resumo.lucro)}</dd></div>
        <div className="linha-resumo"><dt><i className="bolinha bg-neg" />Despesas</dt><dd className={resumo.despesas > 0 ? 'neg' : 'zero'}>{brl(resumo.despesas)}</dd></div>
        <div className="linha-resumo total"><dt>Total faturado</dt><dd>{brl(resumo.total)}</dd></div>
        <div className="linha-resumo"><dt>A receber (todos os orçamentos)</dt><dd className={resumo.a_receber > 0 ? 'neg' : 'zero'}>{brl(resumo.a_receber)}</dd></div>
      </dl>
      <p className="nota">Considera os orçamentos quitados neste mês.</p>
    </div>
  );
}

export default function Dashboard({ dash, orcamentos, acoes, aoNovo }) {
  if (!dash) return <p className="vazio">Carregando…</p>;
  const { total_orcamentos: t, entregues: e, pendentes_entrega: p, lucro_mes: l, resumo, serie_lucro } = dash;

  return (
    <>
      <section className="kpis">
        <Kpi icone="documento" titulo="Orçamentos do mês" valor={t.valor} variacao={t.variacao} />
        <Kpi icone="check" titulo="Entregues no mês" valor={e.valor} variacao={e.variacao} />
        <Kpi icone="relogio" titulo="Pendentes de entrega" valor={p.valor} variacao={p.variacao} />
        <Kpi icone="cifrao" titulo="Lucro do mês" valor={brl(l.valor)} classe={sinal(l.valor)} variacao={l.variacao} />
      </section>

      <section className="duas-colunas">
        <div className="card">
          <header className="card-topo"><Icone nome="grafico" /><h2>Evolução do lucro</h2><span className="chip">Últimos 6 meses</span></header>
          <GraficoLucro serie={serie_lucro} />
        </div>
        <div className="card">
          <header className="card-topo"><Icone nome="cifrao" /><h2>Resumo financeiro</h2></header>
          <Resumo resumo={resumo} />
        </div>
      </section>

      <section className="card">
        <header className="card-topo">
          <Icone nome="lista" /><h2>Últimos orçamentos</h2>
          <button className="btn" onClick={aoNovo}><Icone nome="mais" size={18} /> Novo orçamento</button>
        </header>
        <TabelaOrcamentos lista={orcamentos.slice(0, 5)} acoes={acoes} />
      </section>
    </>
  );
}
