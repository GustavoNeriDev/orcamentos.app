require('dotenv').config();
const express = require('express');
const helmet = require('helmet');
const fs = require('fs');
const path = require('path');
const { iniciar } = require('./db');
const auth = require('./middleware/auth');
const verificarOrigem = require('./middleware/origem');
const { https } = require('./cookies');

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 16) {
  console.error('Defina JWT_SECRET (mínimo 16 caracteres) no arquivo .env');
  process.exit(1);
}

const app = express();

// Atrás de um proxy (Render, Caddy, Nginx), confia no IP real do visitante. Necessário para o bloqueio e o registro de IP.
if (process.env.TRUST_PROXY) app.set('trust proxy', Number(process.env.TRUST_PROXY));

// Sem HTTPS (rede interna por http://IP) não pode forçar https nem HSTS, senão o navegador não carrega o site.
const seguro = https();
app.use(
  helmet({
    hsts: seguro,
    contentSecurityPolicy: {
      directives: {
        ...helmet.contentSecurityPolicy.getDefaultDirectives(),
        ...(seguro ? {} : { 'upgrade-insecure-requests': null }),
      },
    },
  })
);
app.use(express.json({ limit: '100kb' }));

// Teste de saúde simples (a Render pode usar este endereço para saber se o serviço está de pé)
app.get('/healthz', (req, res) => res.send('ok'));

// Respostas da API nunca ficam em cache e pedidos que alteram dados precisam vir do próprio site
app.use('/api', (req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
}, verificarOrigem);

app.use('/api/auth', require('./routes/auth'));
app.use('/api/orcamentos', auth, require('./routes/orcamentos'));
app.use('/api/dashboard', auth, require('./routes/dashboard'));
app.use('/api/auditoria', auth, require('./routes/auditoria'));
app.use('/api', (req, res) => res.status(404).json({ erro: 'Rota não encontrada.' }));

// Em produção, o backend entrega o frontend já compilado (frontend/dist)
const dist = path.join(__dirname, '..', '..', 'frontend', 'dist');
if (fs.existsSync(dist)) {
  app.use(express.static(dist));
  app.get('*', (req, res) => res.sendFile(path.join(dist, 'index.html')));
}

app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') return res.status(400).json({ erro: 'Requisição inválida.' });
  console.error(err);
  res.status(500).json({ erro: 'Erro interno do servidor.' });
});

const porta = process.env.PORT || 3001;
const host = process.env.HOST || undefined;

iniciar()
  .then(() => app.listen(porta, host, () => console.log(`Servidor rodando na porta ${porta}`)))
  .catch((e) => {
    console.error('Não consegui preparar o banco de dados:', e.message);
    process.exit(1);
  });
