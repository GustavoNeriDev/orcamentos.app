export const brl = (n) =>
  Number(n || 0).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
export const dataBR = (iso) =>
  iso ? iso.slice(0, 10).split("-").reverse().join("/") : "—";
export const numero = (id) => "#" + String(id).padStart(3, "0");
// classe de cor: positivo = verde, negativo = vermelho
export const sinal = (n) => (n > 0 ? "pos" : n < 0 ? "neg" : "zero");
export const hojeISO = () => new Date().toLocaleDateString("sv-SE");
export const atrasado = (o) =>
  !o.entrega_concluida &&
  !!o.previsao_entrega &&
  o.previsao_entrega < hojeISO();

const MESES = [
  "Jan",
  "Fev",
  "Mar",
  "Abr",
  "Mai",
  "Jun",
  "Jul",
  "Ago",
  "Set",
  "Out",
  "Nov",
  "Dez",
];
export const mesLabel = (ym) => {
  const [a, m] = ym.split("-");
  return `${MESES[Number(m) - 1]}/${a.slice(2)}`;
};

export const amanhaISO = () => {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toLocaleDateString("sv-SE");
};

// Entregas ainda não feitas que pedem atenção: atrasadas, de hoje e de amanhã
export function avisosEntrega(orcamentos) {
  const hoje = hojeISO();
  const amanha = amanhaISO();
  const pendentes = orcamentos.filter(
    (o) => !o.entrega_concluida && o.previsao_entrega,
  );
  const atrasadas = pendentes
    .filter((o) => o.previsao_entrega < hoje)
    .sort((a, b) => a.previsao_entrega.localeCompare(b.previsao_entrega));
  const deHoje = pendentes.filter((o) => o.previsao_entrega === hoje);
  const deAmanha = pendentes.filter((o) => o.previsao_entrega === amanha);
  return {
    atrasadas,
    hoje: deHoje,
    amanha: deAmanha,
    total: atrasadas.length + deHoje.length + deAmanha.length,
  };
}
