# WordLoop — Frontend

Interface web do **WordLoop**: app para construir vocabulário em inglês com cadastro de palavras, metas diárias, quiz, jogo de pares e tradução.

Este projeto fica em `english-saas-frontend/WordLoop` e consome a API em `english-saas-backend`.

## Tecnologias

- [Vue 3](https://vuejs.org/) (Composition API + `<script setup>`)
- [Vite](https://vite.dev/) 8
- [Vue Router](https://router.vuejs.org/) 5
- [Pinia](https://pinia.vuejs.org/) 3
- [Axios](https://axios-http.com/) — chamadas HTTP à API

## Pré-requisitos

- Node.js `^20.19.0` ou `>=22.12.0` (ver `package.json` → `engines`)
- Backend rodando em `http://localhost:3000` ([README do backend](../../english-saas-backend/README.md))

## Instalação

```bash
cd english-saas-frontend/WordLoop
npm install
```

## Executar

| Comando | Descrição |
|---------|-----------|
| `npm run dev` | Servidor de desenvolvimento (Vite) — geralmente `http://localhost:5173` |
| `npm run build` | Build de produção em `dist/` |
| `npm run preview` | Preview do build |
| `npm run lint` | ESLint + Oxlint |
| `npm run format` | Prettier em `src/` |

```bash
npm run dev
```

Abra o endereço exibido no terminal (ex.: `http://localhost:5173`).

## Conexão com a API

A base URL está em `src/services/api.js`:

```js
const api = axios.create({
  baseURL: 'http://localhost:3000'
})
```

Se o backend usar outra porta ou host, altere `baseURL` ou use variável de ambiente do Vite (ex.: `VITE_API_URL` no `.env` local).

### Autenticação

1. Login em `/` → `POST /login`
2. O JWT é salvo em `localStorage` com a chave `token`
3. Páginas autenticadas enviam `Authorization: Bearer <token>` nas requisições

## Rotas da aplicação

| Rota | Página | Descrição |
|------|--------|-----------|
| `/` | Login | Entrada na conta |
| `/register` | Cadastro | Criação de conta |
| `/dashboard` | Dashboard | Vocabulário, metas, streak, adicionar palavras |
| `/quiz` | Quiz | Perguntas com base nas suas palavras |
| `/match-pairs` | Match Pairs | Jogo de associar inglês ↔ português |
| `/profile` | Perfil | Dados do usuário e meta diária |

A navbar é ocultada nas rotas `/` e `/register` (`App.vue`).

## Funcionalidades

- **Vocabulário** — CRUD de palavras com frase em inglês e português
- **Tradução** — auxílio ao cadastrar palavras via `POST /translate`
- **Meta diária** — acompanhe progresso e projeção anual no dashboard
- **Streak** — gráfico dos últimos 30 dias (`GET /streak`)
- **Quiz** — modo de revisão com palavras salvas
- **Match Pairs** — memorização por associação

## Estrutura do projeto

```
WordLoop/
├── public/
├── src/
│   ├── assets/styles/
│   │   └── global.css       # Estilos globais e tema
│   ├── components/
│   │   └── Navbar.vue
│   ├── pages/
│   │   ├── LoginPage.vue
│   │   ├── RegisterPage.vue
│   │   ├── DashboardPage.vue
│   │   ├── QuizPage.vue
│   │   ├── MatchPairsPage.vue
│   │   └── ProfilePage.vue
│   ├── router/
│   │   └── index.js
│   ├── services/
│   │   ├── api.js           # Cliente Axios (API principal)
│   │   └── translate.js     # Helpers de tradução
│   ├── stores/
│   ├── App.vue
│   └── main.js
├── index.html
├── vite.config.js
└── package.json
```

## Fluxo recomendado (dev)

1. Suba o PostgreSQL e configure o `.env` do backend
2. No backend: `npm run dev` (porta 3000)
3. Neste projeto: `npm run dev` (porta 5173)
4. Acesse `/register` ou `/` para testar

## Build para produção

```bash
npm run build
```

Sirva a pasta `dist/` com Nginx, Vercel, Netlify etc. Configure a URL da API no cliente para o ambiente de produção.

## Backend

Documentação da API, variáveis de ambiente e Prisma:

[english-saas-backend/README.md](../../english-saas-backend/README.md)

## Licença

Projeto privado (`"private": true` no `package.json`).
