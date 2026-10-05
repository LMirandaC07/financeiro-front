# FinanceApp

Frontend React do FinanceApp, com tema escuro, detalhes em verde e layout responsivo.

## Funcionalidades
- Cadastro e login integrados à API existente.
- Resumo de saldo, receitas e despesas.
- Registro de transações, com mensagens de sucesso e erro.
- Busca por descrição/categoria e filtros por tipo.
- Despesas agrupadas por categoria, calculadas a partir dos registros retornados.
- Sessão encerrada em respostas 401; falhas de conexão permitem nova tentativa.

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

## Integração mantida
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

## Verificação desta reformulação
A sintaxe dos oito módulos JS/JSX foi validada com Babel. Não foi possível instalar dependências devido a EPERM no runtime Windows, nem abrir a prévia local no navegador. Build Vite, ESLint, verificação visual e integração com backend real permanecem pendentes. Nenhuma alteração foi publicada no GitHub ou na Vercel.

As estatísticas correspondem a todos os registros retornados pela API, sem filtro mensal. Não há edição/exclusão nesta versão, nem novos endpoints de backend.
