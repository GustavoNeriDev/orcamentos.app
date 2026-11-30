# Sistema de orçamentos

Backend em Node.js (Express, SQLite, JWT) e frontend em React (Vite).
Só o administrador entra: não existe cadastro público de usuários.

## 1. Backend

```bash
cd backend
npm install
cp .env.example .env        # abra o .env e troque o JWT_SECRET por uma frase longa e aleatória
npm run criar-admin -- seu@email.com "sua-senha-com-8-ou-mais-caracteres"
npm run dev                 # http://localhost:3001
```

Para trocar a senha depois, rode o `criar-admin` de novo com o mesmo e-mail.
O banco fica em `backend/data/orcamentos.db`. Faça backup desse arquivo.

## 2. Frontend (desenvolvimento)

```bash
cd frontend
npm install
npm run dev                 # http://localhost:5173
```

Com o backend rodando, o Vite encaminha as chamadas `/api` para ele.

## 3. Publicar (um servidor só)

```bash
cd frontend && npm run build
cd ../backend && npm start
```

Se a pasta `frontend/dist` existir, o backend entrega o site e a API juntos
em `http://localhost:3001`. Em um servidor público, use HTTPS.

## Personalização

- **Logo:** salve em `frontend/public/logo.png`. Sem o arquivo, aparece o nome da marca.
- **Nome e slogan:** `frontend/src/marca.js`.
- **Cores e temas claro/escuro:** variáveis no começo de `frontend/src/styles.css`.
  Verde = valores positivos (`--pos`), vermelho = valores negativos (`--neg`).

## Como os números são calculados

- **Pendente** = valor do orçamento − pagamentos registrados (nunca é digitado).
- **Pago em parcelas:** cada pagamento é um lançamento (data, valor, forma).
- **Lucro e despesas** do dashboard entram quando o orçamento é quitado
  (totalmente pago), no mês da última parcela. Lucro = valor do orçamento − custo.
- **Pendentes de entrega** e **Entregues no mês** usam a data em que a entrega foi marcada.

## Estrutura

```
backend/src   db.js, services.js (cálculos), routes/, middleware/auth.js
backend/scripts/criar-admin.js
frontend/src  App.jsx, api.js, pages/, components/, styles.css
```
