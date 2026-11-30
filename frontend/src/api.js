const BASE = '/api';

async function req(caminho, { method = 'GET', body } = {}) {
  const res = await fetch(BASE + caminho, {
    method,
    credentials: 'same-origin',
    headers: body ? { 'Content-Type': 'application/json' } : {},
    body: body ? JSON.stringify(body) : undefined,
  });
  const dados = res.status === 204 ? {} : await res.json().catch(() => ({}));

  // Sessão expirada: recarrega a página, que volta para a tela de login
  if (res.status === 401 && !['/auth/login', '/auth/eu'].includes(caminho)) window.location.reload();
  if (!res.ok) throw new Error(dados.erro || 'Algo deu errado. Tente novamente.');
  return dados;
}

export const api = {
  eu: () => req('/auth/eu'),
  login: (email, senha) => req('/auth/login', { method: 'POST', body: { email, senha } }),
  sair: () => req('/auth/sair', { method: 'POST' }),
  listar: () => req('/orcamentos'),
  criar: (b) => req('/orcamentos', { method: 'POST', body: b }),
  atualizar: (id, b) => req(`/orcamentos/${id}`, { method: 'PUT', body: b }),
  excluir: (id) => req(`/orcamentos/${id}`, { method: 'DELETE' }),
  alternarEntrega: (id) => req(`/orcamentos/${id}/entrega`, { method: 'PATCH' }),
  pagar: (id, b) => req(`/orcamentos/${id}/pagamentos`, { method: 'POST', body: b }),
  excluirPagamento: (id) => req(`/orcamentos/pagamentos/${id}`, { method: 'DELETE' }),
  dashboard: () => req('/dashboard'),
  auditoria: () => req('/auditoria'),
};
