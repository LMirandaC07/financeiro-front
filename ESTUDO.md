# Guia inicial da reformulação

## O que acontece quando você entra
AuthForm coleta os campos com FormData e envia para a API usando Axios. A resposta traz o token JWT e o nome. Esses valores são guardados no localStorage e a navegação abre /dashboard. O frontend utiliza o token; sua validação e as permissões são responsabilidade do backend.

## Como os dados chegam ao painel
useEffect inicia a consulta quando o Dashboard abre. Promise.all consulta resumo e transações em paralelo. useState guarda os resultados e o React atualiza a tela. AbortController cancela a consulta ao sair da página, evitando aplicar resultados de uma requisição cancelada.

## Como uma transação é registrada
O formulário valida campos obrigatórios e exige valor maior que zero. O código converte valor de texto para número, envia o POST e consulta os dados novamente. Durante o envio, o botão fica desabilitado. Falhas aparecem ao usuário.

## O que acontece sem consultar a API novamente
A busca e os filtros usam Array.filter sobre os registros já carregados. As categorias usam Array.reduce para somar despesas e ordenar os maiores totais. Esses valores são calculados a partir do estado existente, sem manter uma segunda cópia em outro estado.

## Por que existe api.js
A URL, o prazo de espera e o envio do token ficam centralizados. Isso evita repetir configuração em cada página. A variável VITE_API_URL permite mudar o backend sem editar componentes. Variáveis VITE são públicas no frontend e não devem guardar segredos.

## Como funciona o visual
index.css contém cores, tamanhos, classes e media queries. CSS Grid organiza cards e colunas; Flexbox organiza barras e grupos de botões. Media queries mudam a composição para celulares. Labels associados aos inputs, foco visível e avisos com role alert/status ajudam no uso por teclado e leitores de tela.

## Exercícios importantes
1. Explique a diferença entre props e state usando AuthForm e seu parâmetro register.
2. Localize onde o JWT é enviado e explique a diferença entre 401 e falha de conexão.
3. Altere a cor principal em --green e observe os componentes.
4. Acrescente um filtro de categoria sem criar um endpoint novo.
5. Explique por que o resumo precisa ser consultado novamente após um POST.
6. Teste os estados sem transações, API indisponível e busca sem resultados.

Este é um registro inicial; o documento de estudo completo dos projetos poderá aprofundar esses exemplos após as verificações e próximas alterações.
