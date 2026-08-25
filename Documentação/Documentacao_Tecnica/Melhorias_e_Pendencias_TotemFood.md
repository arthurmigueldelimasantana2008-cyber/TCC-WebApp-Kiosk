# 🔧 Melhorias e Pendências — TotemFood

> Análise completa do que pode ser melhorado e do que falta para o projeto ficar pronto.
> Cada item está classificado por **prioridade** e **categoria**.
>
> **Última verificação**: 2026-08-25 — código revisado item a item contra o estado atual do repositório.

---

## 1. 🔴 Bugs e Problemas Críticos

### ✅ Já corrigidos

- **1.1 `.returning('id')` no Postgres** — corrigido em `authController.js`, `productController.js` e `orderController.js`. Todos os `insert()` agora usam `.returning('id')`.
- **1.2 Rota `/setup-seed` exposta** — corrigido. Agora exige `key === process.env.SETUP_SEED_KEY` e retorna 403 se a env var não estiver definida ([setup.js](file:///d:/TCCv3.5/TCCv3/TCCv3/backend/src/routes/setup.js#L10)).
- **1.3 JWT secrets fracos** — corrigido. O `.env` atual usa secrets aleatórios de 128 caracteres hex.
- **1.5 Endpoint `summary` incompleto** — corrigido. `userController.js` agora retorna `total_alunos`, `status_counts`, `top_produtos` e `alerta_estoque`.
- **1.6 Fuso horário** — corrigido. `isCantinhaAberta()` agora usa `toLocaleString('en-US', { timeZone: 'America/Sao_Paulo' })`.
- **1.7 Race condition no número do pedido** — corrigido. `gerarNumeroPedido` agora roda dentro da transação com `.forUpdate()` (lock de linha).
- **1.8 `.gitignore` ausente** — corrigido. Existe `.gitignore` na raiz com `node_modules/`, `.env` e `dist/`.
- **1.9 Detecção de duplicata de email** — corrigido. `userController.js` agora usa `err.code === '23505'`.

### 🔴 Ainda pendentes / novo achado crítico

### 1.4 [NOVO ACHADO] `.env` continua rastreado pelo Git com credenciais reais, mesmo após o `.gitignore`

**Arquivo**: `backend/.env`

**Problema**: adicionar `.env` ao `.gitignore` **não remove** um arquivo que já estava versionado. Rodei `git ls-files` no repositório (`TCCv3/TCCv3`, remoto `github.com/Nick-Diorio/TotemFood`) e `backend/.env` **ainda aparece como arquivo rastreado**, com `git status` mostrando modificações pendentes nele. Isso significa que:
- O `.env` com a `DATABASE_URL` (usuário e senha do Postgres/Neon), `JWT_SECRET`, `JWT_REFRESH_SECRET` e `SETUP_SEED_KEY` **atuais** está no histórico do Git e continuará sendo commitado a cada `git add .`/`git commit`, mesmo com o `.gitignore`.
- Se o repositório é público no GitHub (ou já foi push), essas credenciais **já estão expostas publicamente no histórico**, independente de quão fortes sejam os secrets gerados no item 1.3.

**Solução**:
```bash
# 1. Parar de rastrear o arquivo (mantém local, remove do próximo commit)
git rm --cached backend/.env
git commit -m "remove .env do controle de versão"

# 2. IMPORTANTE: o arquivo ainda existe no histórico antigo. Se o repo for público,
#    considere os secrets atuais como comprometidos e troque-os:
#    - Gerar novos JWT_SECRET / JWT_REFRESH_SECRET
#    - Trocar a senha do banco no Neon e atualizar DATABASE_URL
#    - Gerar novo SETUP_SEED_KEY

# 3. (Opcional, se quiser limpar o histórico) usar git filter-repo ou BFG Repo-Cleaner
#    para remover o .env de todos os commits antigos.
```

> [!CAUTION]
> Este é o item mais urgente da lista agora. Diferente do bug 1.1 (que quebrava a demo), este é um **vazamento de credenciais ativo** — a senha do banco de produção pode estar publicamente visível no GitHub agora mesmo.

---

### 1.10 `mysql2` como dependência não utilizada — ainda pendente

**Arquivo**: `backend/package.json`

**Problema**: `mysql2` continua presente nas dependências, mas o projeto usa exclusivamente PostgreSQL.

**Solução**: `npm uninstall mysql2` no diretório `backend`.

---

### 1.11 Produto com `price: 0` pode ser criado — ainda pendente

**Arquivo**: `backend/src/controllers/productController.js` (linha ~65)

**Problema**: a validação continua `isNaN(price) || price < 0`, então `price === 0` ainda passa.

**Solução**: alterar para `price <= 0`.

---

## 2. 🟡 Funcionalidades Faltando para Completar

Funcionalidades essenciais que o projeto precisa para ser considerado "completo" como TCC.

### 2.1 Dashboard com dados reais

**Prioridade**: 🔴 Alta

O dashboard é a página principal do admin, mas está **quase todo vazio** porque o backend não retorna os dados esperados (ver bug 1.5). Completar:
- Total de alunos cadastrados
- Contagem de pedidos por status
- Ranking dos produtos mais vendidos
- Alertas de estoque (esgotados + baixo estoque)

---

### 2.2 Persistência do carrinho

**Prioridade**: 🟡 Média

O carrinho é mantido apenas em `useState` — ao recarregar a página, tudo é perdido. Seria bom persistir no `localStorage`.

---

### 2.3 Cancelamento de pedido

**Prioridade**: 🟡 Média

Não existe funcionalidade para cancelar um pedido (nem pelo aluno, nem pelo admin). O estoque já foi decrementado e não tem como reverter.

**Sugestão**: adicionar status `cancelado` e endpoint `PATCH /api/orders/:id/cancel` que restaura o estoque.

---

### 2.4 Validação de geolocalização obrigatória

**Prioridade**: 🟡 Média

No `CartPage`, a verificação de geolocalização é **opcional** — se der erro, o aluno pode prosseguir com o pedido mesmo assim (`geoStatus === 'error'` não bloqueia). E se o aluno nem clicar em "Verificar", `geoStatus` fica em `'idle'` e o pedido é permitido.

**Sugestão**: tornar a verificação obrigatória, ou pelo menos verificar no backend também (passar lat/lng junto com o pedido).

---

### 2.5 Página de perfil do aluno

**Prioridade**: 🟢 Baixa

Não existe página para o aluno alterar senha, nome ou ver seus dados.

---

### 2.6 Paginação nas listagens

**Prioridade**: 🟡 Média

Todas as listagens (produtos, pedidos, usuários, emails) carregam **todos os registros de uma vez**. Com muitos dados, isso ficará lento.

**Sugestão**: implementar paginação no backend (query params `?page=1&limit=20`) e no frontend.

---

### 2.7 Notificações em tempo real

**Prioridade**: 🟢 Baixa

O `MyOrdersPage` faz polling a cada 30 segundos, mas seria melhor usar **WebSocket** (Socket.io) para notificações em tempo real quando o pedido mudar de status.

---

### 2.8 Histórico de vendas / relatório por período

**Prioridade**: 🟡 Média

O dashboard mostra apenas "hoje" e "total". Para um TCC completo, seria bom ter:
- Filtro por data (de/até)
- Receita por dia/semana/mês (gráfico)
- Exportação de relatório em PDF ou Excel

---

### 2.9 Imagens reais de produtos

**Prioridade**: 🟡 Média

Os produtos usam **emojis** como imagem. Para um sistema real, seria necessário:
- Upload de imagem do produto
- Armazenamento (Cloudinary, S3, ou sistema de arquivos)
- Exibição no cardápio e na tabela admin

---

### 2.10 Esqueci minha senha / Recuperação

**Prioridade**: 🟡 Média

Não existe fluxo de "esqueci minha senha" (envio de email com link de reset).

---

### 2.11 Confirmação de pagamento

**Prioridade**: 🟡 Média

O sistema aceita o método de pagamento (PIX, crédito, etc.) mas **não verifica se o pagamento foi realmente feito**. É apenas um campo informativo. Para os métodos "crédito" e "débito", a tela mostra "Em breve".

---

### 2.12 Mapa visual na página de geolocalização

**Prioridade**: 🟢 Baixa

A página de Área Geo cadastra coordenadas manualmente (digitando lat/lng), mas não mostra um **mapa visual** do polígono.

**Sugestão**: integrar com **Leaflet.js** ou **Google Maps API** para permitir desenhar o polígono no mapa.

---

### 2.13 README do projeto

**Prioridade**: 🟡 Média

O projeto não tem um `README.md` com instruções de setup, explicação do projeto, screenshots, etc. Essencial para um TCC.

---

## 3. 🔒 Melhorias de Segurança

### 3.1 Rate limiting

**Problema**: nenhuma rota tem rate limiting. Um atacante pode fazer brute force no login ou spam de pedidos.

**Solução**: instalar `express-rate-limit`:
```javascript
import rateLimit from 'express-rate-limit'
app.use('/api/auth', rateLimit({ windowMs: 15 * 60 * 1000, max: 20 }))
```

---

### 3.2 Validação de input (sanitização)

**Problema**: os inputs não são sanitizados. Nomes, descrições e emails poderiam conter scripts maliciosos (XSS). Embora o React escape HTML por padrão, inputs que chegam ao banco sem sanitização são um risco.

**Solução**: usar `express-validator` ou `joi` para validação robusta no backend.

---

### 3.3 Helmet para headers de segurança

**Problema**: o Express não configura headers de segurança (X-Content-Type-Options, X-Frame-Options, etc.).

**Solução**: `npm install helmet` e `app.use(helmet())`.

---

### 3.4 CORS muito permissivo

**Arquivo**: [app.js L17-L20](file:///c:/Users/Aluno/Documents/TCC/TCCv3/TCCv3/backend/src/app.js#L17-L20)

**Problema**: `origin: process.env.FRONTEND_URL || '*'` — se `FRONTEND_URL` não estiver definida, aceita requisições de qualquer origem.

**Solução**: em produção, garantir que `FRONTEND_URL` sempre esteja definida.

---

### 3.5 Verificação de geolocalização no backend

**Problema**: a verificação de geolocalização é feita apenas no frontend (que pode ser manipulado). O backend não valida se o aluno está dentro da área ao criar um pedido.

**Solução**: exigir `latitude` e `longitude` no `POST /api/orders` e validar no backend.

---

### 3.6 Audit log / Log de ações administrativas

**Problema**: não há log de quem fez o quê (quem removeu um produto, quem avançou um pedido). Importante para rastreabilidade.

---

### 3.7 Logout não invalida access token

**Problema**: o logout apenas limpa o refresh token do banco, mas o **access token continua válido** até expirar (15 minutos). Um atacante que capturou o access token ainda pode usá-lo.

**Solução**: implementar uma blacklist de tokens ou reduzir o tempo de expiração do access token.

---

### 3.8 Sem proteção CSRF

**Problema**: como a autenticação usa tokens no localStorage (não cookies), CSRF não é um risco direto. Mas se migrar para cookies, será necessário.

---

## 4. 🎨 Melhorias de UX/UI

### 4.1 Menu mobile (bottom navigation)

O `StudentLayout` esconde os links de navegação em telas menores (`hidden sm:flex`). Em mobile, o aluno não vê "Cardápio" e "Meus Pedidos" no header.

**Solução**: adicionar uma **bottom navigation bar** no mobile.

---

### 4.2 Feedback visual ao adicionar ao carrinho

Ao clicar "Adicionar ao carrinho", apenas aparece um toast. Seria mais intuitivo ter uma **micro-animação** (ex: o item "voa" até o ícone do carrinho).

---

### 4.3 Confirmação antes de finalizar pedido

O botão "Finalizar Pedido" executa imediatamente sem confirmação. Deveria abrir um **modal de resumo** antes de confirmar.

---

### 4.4 Dark mode

O projeto usa apenas o tema claro. Seria um diferencial para TCC ter um **dark mode**.

---

### 4.5 Loading global

Quando a página carrega os dados da API, o `Guard` mostra um spinner genérico. Poderia ter um **loading skeleton** mais elaborado.

---

### 4.6 PWA (Progressive Web App)

Para funcionar melhor em celulares, converter em **PWA** com:
- `manifest.json`
- Service worker
- Ícone para home screen
- Splash screen

---

### 4.7 Acessibilidade (a11y)

- Adicionar `aria-labels` nos botões que são apenas ícones
- Garantir contraste de cores adequado
- Testar navegação por teclado

---

### 4.8 Idioma consistente

O código mistura português e inglês:
- Controllers em inglês: `create`, `update`, `remove`
- Variáveis em português: `senhaCorreta`, `itensProcessados`, `pedidoCriado`
- Mensagens em português: "Credenciais inválidas"

**Sugestão**: padronizar todo o código em um idioma (preferencialmente inglês para o código, português para mensagens ao usuário).

---

## 5. 🏗️ Melhorias de Código e Arquitetura

### 5.1 Falta de camada Service

Os controllers fazem **tudo**: validação, lógica de negócio e acesso ao banco. Separar em `controllers → services → repositories` melhoraria manutenibilidade.

---

### 5.2 Falta de testes

Zero testes unitários ou de integração. Para um TCC, ao menos testes dos endpoints principais seriam valiosos.

**Sugestão**: usar `vitest` ou `jest` + `supertest`:
```bash
npm install -D vitest supertest
```

---

### 5.3 Falta de tratamento de erro centralizado

Os erros são tratados individualmente em cada controller com `try/catch`. Um middleware de erro centralizado seria mais limpo.

---

### 5.4 N+1 queries nos pedidos

**Arquivo**: [orderController.js L191-L194](file:///c:/Users/Aluno/Documents/TCC/TCCv3/TCCv3/backend/src/controllers/orderController.js#L191-L194)

```javascript
for (const pedido of pedidos) {
  pedido.items = await db('order_items').where({ order_id: pedido.id })
}
```

**Problema**: para N pedidos, faz N+1 queries. Com 100 pedidos, são 101 queries.

**Solução**: buscar todos os items de uma vez e mapear em memória:
```javascript
const orderIds = pedidos.map(p => p.id)
const allItems = await db('order_items').whereIn('order_id', orderIds)
pedidos.forEach(p => {
  p.items = allItems.filter(i => i.order_id === p.id)
})
```

---

### 5.5 Duplicação de código entre `seeds` e `setup`

O arquivo [001_initial_data.js](file:///c:/Users/Aluno/Documents/TCC/TCCv3/TCCv3/backend/seeds/001_initial_data.js) e a rota [setup.js](file:///c:/Users/Aluno/Documents/TCC/TCCv3/TCCv3/backend/src/routes/setup.js) fazem basicamente a mesma coisa. Deveria existir apenas um local para dados de seed.

---

### 5.6 Variáveis de ambiente sem validação

O backend assume que `JWT_SECRET`, `DATABASE_URL`, etc. existem, mas não valida na inicialização.

**Solução**: usar `envalid` ou verificar manualmente no startup:
```javascript
const required = ['JWT_SECRET', 'JWT_REFRESH_SECRET', 'DATABASE_URL']
for (const key of required) {
  if (!process.env[key]) throw new Error(`Missing env var: ${key}`)
}
```

---

### 5.7 Hooks do frontend não tratam unmount

Os hooks `useProducts` e `useOrders` não cancelam requests pendentes quando o componente é desmontado (pode causar "setState on unmounted component").

**Solução**: usar `AbortController` ou verificar se o componente ainda está montado.

---

### 5.8 Falta de TypeScript

O projeto inteiro é em JavaScript puro. TypeScript melhoraria a confiabilidade e a documentação do código.

---

### 5.9 Console.log em produção

Vários controllers têm `console.error(err)` que expõem stack traces no log de produção.

**Solução**: usar uma lib de logging como `winston` ou `pino` com níveis (debug, info, error).

---

### 5.10 `postcss.config.js` como módulo

O PostCSS config usa `export default` (ESM) mas alguns ambientes esperam CommonJS. Pode causar problemas dependendo da versão do PostCSS.

---

## 📊 Resumo por Prioridade

| Prioridade | Qtd | Status |
|---|---|---|
| 🔴 **Crítica** | 3 restantes de 11 | 8 já corrigidos ✅ (returning id, setup-seed, JWT secrets, dashboard, fuso horário, race condition, gitignore, duplicata de email). Restam: **1.4 (.env ainda rastreado no Git — urgente)**, 1.10 (mysql2), 1.11 (price ≤ 0) |
| 🟡 **Média** | 16 | Ainda não verificados a fundo nesta passagem — ver seção 2 e 3 (persistir carrinho, cancelar pedido, geo obrigatória, paginação, rate limit, imagens reais) |
| 🟢 **Baixa** | 10 | Dark mode, PWA, TypeScript, WebSocket, perfil do aluno |

> [!CAUTION]
> **Ação mais urgente agora**: o item 1.4 é um vazamento de credenciais real e ativo (não apenas teórico) — o `.env` com a senha do banco de produção ainda está rastreado pelo Git. Trate isso antes de qualquer outra coisa, especialmente se o repositório no GitHub for público.

> [!IMPORTANT]
> Os itens que bloqueavam a demo ao vivo (1.1, 1.5, 1.6) **já foram corrigidos**. A apresentação não deve mais quebrar por esses motivos específicos.

> [!TIP]
> Os itens de segurança (seção 3) são ótimos para mencionar na **conclusão do TCC** como "trabalhos futuros e melhorias propostas", mesmo que não sejam implementados. A seção 2 (funcionalidades) e 3 (segurança) desta lista ainda não foram reverificadas contra o código atual — apenas a seção 1 (críticos) foi auditada nesta passagem.
