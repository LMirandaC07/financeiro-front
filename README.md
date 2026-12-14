# FinanceApp — Front-end

Interface React para acompanhar o saldo, registrar transações e visualizar despesas por categoria.

![React](https://img.shields.io/badge/React-26364A?style=flat-square&logo=react&logoColor=white) ![Vite](https://img.shields.io/badge/Vite-26364A?style=flat-square&logo=vite&logoColor=white) ![Axios](https://img.shields.io/badge/Axios-26364A?style=flat-square&logo=axios&logoColor=white)

[API](https://github.com/LMirandaC07/financeiro-api) · [Demonstração com dados fictícios](https://financeiro-front-azure.vercel.app/demo)

## Funcionalidades

- Cadastro e login integrados à API existente.
- Resumo de saldo, receitas e despesas.
- Registro de transações, com mensagens de sucesso e erro.
- Busca por descrição/categoria e filtros por tipo.
- Despesas agrupadas por categoria, calculadas a partir dos registros retornados.
- Sessão encerrada em respostas 401; falhas de conexão permitem nova tentativa.
- Demonstração em `/demo`, com dados fictícios e registros descartados ao sair.

## Executar

Requer Node.js compatível com Vite 8 (22.12+ ou 24 LTS) e npm.

```sh
npm ci
npm run dev
```

Copie `.env.example` para `.env` para alterar o endereço do backend. A variável é `VITE_API_URL`. Reinicie o servidor ao alterar a configuração. A API precisa permitir a origem do frontend em sua configuração de CORS.

```sh
npm run lint
npm run build
```

## Integração com a API

- POST /api/auth/login: email, senha.
- POST /api/auth/register: nome, email, senha.
- GET /api/transacoes/resumo: totalReceitas, totalDespesas, saldo.
- GET /api/transacoes: lista de transações.
- POST /api/transacoes: descricao, valor, tipo, categoria, data.

Login/cadastro esperam token e nome na resposta. As chamadas autenticadas enviam Authorization: Bearer token. O armazenamento da sessão segue o projeto original, usando localStorage.

## Estrutura

- src/components/AuthForm.jsx: formulário compartilhado entre login e cadastro.
- src/components/Brand.jsx: identidade visual.
- src/api.js: cliente Axios, sessão e mensagens de erro.
- src/pages/Dashboard.jsx: resumo, filtros, formulário e categorias.
- src/index.css: tema, componentes e adaptações para telas pequenas.

## Hospedagem

Na Vercel, use o preset Vite com saída em `dist`. O arquivo `vercel.json` permite abrir as rotas React diretamente. Para acessar contas reais, configure `VITE_API_URL` com a origem HTTPS da API e permita o domínio do front-end no CORS do backend.

As estatísticas correspondem a todos os registros retornados pela API, sem filtro mensal. Não há edição/exclusão nesta versão, nem novos endpoints de backend.
