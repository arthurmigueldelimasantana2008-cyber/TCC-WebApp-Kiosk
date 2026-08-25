# 📋 Documentação Completa — TotemFood

> **Projeto TCC** — Sistema de cantina escolar digital para a ETEC.
> Permite que alunos façam pedidos de lanches pelo celular e que administradores gerenciem toda a operação da cantina.

---

## 1. Visão Geral

O **TotemFood** é uma aplicação web fullstack composta por:

| Camada | Tecnologia | Porta |
|---|---|---|
| **Frontend** | React 18 + Vite + TailwindCSS 3 | `5173` |
| **Backend** | Node.js + Express.js (ESM) | `3001` |
| **Banco de Dados** | PostgreSQL (Neon — hospedado na nuvem) | — |
| **ORM / Query Builder** | Knex.js | — |

A aplicação possui **dois perfis de usuário**:
- **Aluno (`student`)**: navega no cardápio, monta carrinho, faz pedidos e acompanha o status.
- **Admin (`admin`)**: gerencia produtos, pedidos, emails autorizados, usuários cadastrados e a área geográfica permitida.

**Deploy planejado:**
- Frontend: [Vercel](https://totem-food.vercel.app)
- Backend: serviço compatível com Node.js (provavelmente Render ou Railway)
- Banco: [Neon](https://neon.tech) (PostgreSQL serverless, região `sa-east-1`)

---

## 2. Estrutura de Diretórios

```
TCCv3/
├── backend/
│   ├── .env                          # Variáveis de ambiente
│   ├── knexfile.js                   # Configuração do Knex (migrations/seeds)
│   ├── package.json                  # Dependências do backend
│   ├── migrations/
│   │   └── 001_create_tables.js      # Criação de todas as tabelas
│   ├── seeds/
│   │   └── 001_initial_data.js       # Dados iniciais (admin, aluno, produtos)
│   └── src/
│       ├── app.js                    # Entry point — Express + CORS + rotas
│       ├── config/
│       │   └── database.js           # Conexão Knex → PostgreSQL (Neon)
│       ├── controllers/
│       │   ├── authController.js     # Login, Register, Refresh, Logout
│       │   ├── productController.js  # CRUD de produtos + reposição estoque
│       │   ├── orderController.js    # Criar pedido, listar, atualizar status
│       │   └── userController.js     # Usuários, emails, relatórios, geolocalização
│       ├── middlewares/
│       │   ├── auth.js               # Validação JWT (Bearer Token)
│       │   └── adminOnly.js          # Restrição role === 'admin'
│       └── routes/
│           ├── auth.js               # POST /login, /register, /refresh, /logout
│           ├── products.js           # GET, POST, PUT, DELETE, PATCH stock
│           ├── orders.js             # POST, GET /mine, GET /, PATCH status
│           ├── users.js              # Usuários, emails, import, geo, relatórios
│           └── setup.js              # Rota GET /setup-seed (popular banco)
│
└── frontend/
    ├── index.html                    # HTML raiz
    ├── package.json                  # Dependências do frontend
    ├── vite.config.js                # Vite + proxy /api → :3001
    ├── tailwind.config.js            # TailwindCSS com fonte Inter
    ├── postcss.config.js             # PostCSS (tailwind + autoprefixer)
    └── src/
        ├── main.jsx                  # Entry point — React + BrowserRouter
        ├── App.jsx                   # Rotas, Guards, Providers
        ├── index.css                 # Estilos globais, animações, design system
        ├── context/
        │   ├── AuthContext.jsx       # Estado de autenticação (login/logout)
        │   └── CartContext.jsx       # Estado do carrinho (itens, total, qty)
        ├── hooks/
        │   ├── useProducts.js        # Hook CRUD produtos (fetch, create, update, delete, restock)
        │   ├── useOrders.js          # Hook pedidos (fetch, create, advanceStatus)
        │   └── useToast.js           # Hook notificações temporárias
        ├── services/
        │   └── api.js                # Axios instance + interceptors (JWT refresh)
        ├── utils/
        │   └── formatters.js         # Formatação BRL, datas, status mapping
        ├── layouts/
        │   ├── StudentLayout.jsx     # Layout do aluno (header + nav)
        │   └── AdminLayout.jsx       # Layout admin (sidebar responsiva)
        ├── components/ui/
        │   ├── Badge.jsx             # Badge colorido (variantes + dot)
        │   ├── EmptyState.jsx        # Estado vazio genérico
        │   ├── Modal.jsx             # Modal de confirmação (default/danger)
        │   ├── Skeleton.jsx          # Loading skeletons (Card, Table, Stat)
        │   ├── StatCard.jsx          # Card de estatística do dashboard
        │   └── Toast.jsx             # Notificação toast (success/error/warning/info)
        └── pages/
            ├── LoginPage.jsx         # Tela de login
            ├── RegisterPage.jsx      # Tela de cadastro de aluno
            ├── MenuPage.jsx          # Cardápio (filtro por categoria + busca)
            ├── CartPage.jsx          # Carrinho + pagamento + geolocalização
            ├── MyOrdersPage.jsx      # Pedidos do aluno (atualização a cada 30s)
            └── admin/
                ├── DashboardPage.jsx # Dashboard com KPIs, top produtos, alertas
                ├── ProductsPage.jsx  # CRUD de produtos (formulário + tabela)
                ├── OrdersPage.jsx    # Gerenciamento de pedidos (avançar status)
                ├── UsersPage.jsx     # Lista de alunos cadastrados
                ├── EmailsPage.jsx    # Whitelist de emails (manual + import .xlsx)
                └── GeoPage.jsx       # Configuração do polígono geográfico
```

---

## 3. Banco de Dados

O banco é **PostgreSQL hospedado no Neon** (cloud serverless). A conexão usa SSL (`rejectUnauthorized: false`) e pool de conexões (min: 2, max: 10).

### 3.1 Tabelas

A migration [001_create_tables.js](file:///c:/Users/Aluno/Documents/TCC/TCCv3/TCCv3/backend/migrations/001_create_tables.js) cria **6 tabelas**:

#### `authorized_emails`
Lista de emails institucionais autorizados a se cadastrar.

| Coluna | Tipo | Descrição |
|---|---|---|
| `id` | SERIAL PK | Identificador |
| `email` | VARCHAR UNIQUE | Email institucional (@aluno.etec.sp.gov.br) |
| `created_at` / `updated_at` | TIMESTAMP | Timestamps automáticos |

#### `users`
Usuários do sistema (alunos e administradores).

| Coluna | Tipo | Descrição |
|---|---|---|
| `id` | SERIAL PK | Identificador |
| `name` | VARCHAR NOT NULL | Nome completo |
| `email` | VARCHAR UNIQUE | Email (institucional ou admin) |
| `password` | VARCHAR NOT NULL | Hash bcrypt da senha |
| `serie` | VARCHAR NULL | Série do aluno (ex: "2º EM") |
| `turma` | VARCHAR NULL | Turma do aluno (ex: "A") |
| `role` | ENUM('student', 'admin') | Perfil — default: `student` |
| `refresh_token` | VARCHAR NULL | JWT refresh token armazenado |
| `created_at` / `updated_at` | TIMESTAMP | Timestamps automáticos |

#### `geo_polygon`
Pontos que formam o polígono da área geográfica permitida da escola.

| Coluna | Tipo | Descrição |
|---|---|---|
| `id` | SERIAL PK | Identificador |
| `order_index` | INTEGER | Ordem do ponto no polígono |
| `latitude` | DECIMAL(10,8) | Latitude GPS |
| `longitude` | DECIMAL(11,8) | Longitude GPS |
| `created_at` / `updated_at` | TIMESTAMP | Timestamps automáticos |

#### `products`
Produtos da cantina (lanches, bebidas, doces).

| Coluna | Tipo | Descrição |
|---|---|---|
| `id` | SERIAL PK | Identificador |
| `name` | VARCHAR NOT NULL | Nome do produto |
| `description` | VARCHAR NULL | Descrição curta |
| `price` | DECIMAL(8,2) | Preço em reais |
| `stock` | INTEGER | Estoque atual — default: 0 |
| `min_stock` | INTEGER | Estoque mínimo para alerta — default: 5 |
| `category` | VARCHAR NULL | Categoria (Lanches, Bebidas, Doces, Saudável) |
| `image` | VARCHAR NULL | Emoji ou URL da imagem |
| `available` | BOOLEAN | Disponibilidade — default: true |
| `created_at` / `updated_at` | TIMESTAMP | Timestamps automáticos |

#### `orders`
Pedidos realizados pelos alunos.

| Coluna | Tipo | Descrição |
|---|---|---|
| `id` | SERIAL PK | Identificador |
| `user_id` | FK → users(id) | Aluno que fez o pedido (SET NULL on delete) |
| `order_number` | VARCHAR UNIQUE | Número do pedido (ex: "001", "002") |
| `total` | DECIMAL(8,2) | Valor total do pedido |
| `status` | ENUM | `recebido` → `preparando` → `pronto` → `entregue` |
| `payment_method` | ENUM | `pix`, `credito`, `debito`, `dinheiro` |
| `created_at` / `updated_at` | TIMESTAMP | Timestamps automáticos |

#### `order_items`
Itens individuais de cada pedido (tabela de relacionamento N:M).

| Coluna | Tipo | Descrição |
|---|---|---|
| `id` | SERIAL PK | Identificador |
| `order_id` | FK → orders(id) | Pedido (CASCADE on delete) |
| `product_id` | FK → products(id) | Produto (SET NULL on delete) |
| `product_name` | VARCHAR | Nome do produto no momento da compra |
| `quantity` | INTEGER | Quantidade comprada |
| `unit_price` | DECIMAL(8,2) | Preço unitário no momento da compra |

### 3.2 Diagrama de Relacionamento

```mermaid
erDiagram
    authorized_emails {
        int id PK
        string email UK
    }
    users {
        int id PK
        string name
        string email UK
        string password
        string serie
        string turma
        enum role
        string refresh_token
    }
    products {
        int id PK
        string name
        decimal price
        int stock
        int min_stock
        string category
        string image
        boolean available
    }
    orders {
        int id PK
        int user_id FK
        string order_number UK
        decimal total
        enum status
        enum payment_method
    }
    order_items {
        int id PK
        int order_id FK
        int product_id FK
        string product_name
        int quantity
        decimal unit_price
    }
    geo_polygon {
        int id PK
        int order_index
        decimal latitude
        decimal longitude
    }

    users ||--o{ orders : "faz"
    orders ||--|{ order_items : "contém"
    products ||--o{ order_items : "referenciado em"
```

---

## 4. Backend — API REST

### 4.1 Inicialização ([app.js](file:///c:/Users/Aluno/Documents/TCC/TCCv3/TCCv3/backend/src/app.js))

1. Carrega variáveis de ambiente (`.env`)
2. Configura CORS (permite apenas `FRONTEND_URL` ou `*`)
3. Registra parsers JSON e URL-encoded
4. Monta as rotas: `/api/auth`, `/api/products`, `/api/orders`, `/api/users`, `/api` (setup)
5. Rota de saúde: `GET /api/health`
6. Handler 404 e handler de erro global (500)
7. **Executa migrations automaticamente** (`db.migrate.latest()`) antes de iniciar o servidor

### 4.2 Autenticação e Segurança

**Estratégia**: JWT com Access Token (15min) + Refresh Token (30 dias).

| Componente | Detalhes |
|---|---|
| Hash de senha | `bcryptjs` com salt round 10 |
| Access Token | JWT com `{ id, email, role }`, expira em 15 minutos |
| Refresh Token | JWT com `{ id }`, expira em 30 dias, salvo no banco |
| Middleware `auth` | Valida `Bearer` token no header `Authorization` |
| Middleware `adminOnly` | Verifica `req.user.role === 'admin'` |

**Fluxo de refresh** (frontend): quando a API retorna 401, o interceptor do Axios usa o refresh token para obter um novo access token transparentemente. Se falhar, faz logout.

### 4.3 Endpoints da API

#### Autenticação (`/api/auth`) — [authController.js](file:///c:/Users/Aluno/Documents/TCC/TCCv3/TCCv3/backend/src/controllers/authController.js)

| Método | Rota | Auth | Descrição |
|---|---|---|---|
| POST | `/api/auth/login` | ❌ | Login com email + senha → retorna tokens + dados do usuário |
| POST | `/api/auth/register` | ❌ | Cadastro de aluno (email deve estar na whitelist e ser `@aluno.etec.sp.gov.br`) |
| POST | `/api/auth/refresh` | ❌ | Gera novo access token a partir do refresh token |
| POST | `/api/auth/logout` | ❌ | Invalida o refresh token no banco |

**Regras de cadastro**:
- Email deve terminar com `@aluno.etec.sp.gov.br`
- Email deve estar na tabela `authorized_emails`
- Senha mínima: 6 caracteres
- Todos os campos obrigatórios: nome, email, senha, série, turma

#### Produtos (`/api/products`) — [productController.js](file:///c:/Users/Aluno/Documents/TCC/TCCv3/TCCv3/backend/src/controllers/productController.js)

| Método | Rota | Auth | Descrição |
|---|---|---|---|
| GET | `/api/products` | ❌ | Lista todos os produtos (ordenados por categoria + nome) |
| GET | `/api/products/:id` | ❌ | Busca produto por ID |
| POST | `/api/products` | Admin | Cria novo produto |
| PUT | `/api/products/:id` | Admin | Atualiza produto existente |
| DELETE | `/api/products/:id` | Admin | Remove produto |
| PATCH | `/api/products/:id/stock` | Admin | Repõe estoque (adiciona `quantity` ao estoque atual) |

**Lógica de estoque**: ao criar/atualizar produto, o campo `available` é calculado automaticamente (`stock > 0`).

#### Pedidos (`/api/orders`) — [orderController.js](file:///c:/Users/Aluno/Documents/TCC/TCCv3/TCCv3/backend/src/controllers/orderController.js)

| Método | Rota | Auth | Descrição |
|---|---|---|---|
| POST | `/api/orders` | Aluno | Cria novo pedido (verifica horário, estoque, valida itens) |
| GET | `/api/orders/mine` | Aluno | Lista pedidos do aluno logado |
| GET | `/api/orders` | Admin | Lista todos os pedidos (com dados do aluno, filtro por status) |
| PATCH | `/api/orders/:id/status` | Admin | Avança status do pedido |

**Regras de criação de pedido**:
1. **Verifica horário**: cantina aberta das 09:00 às 15:30
2. **Valida itens**: cada item precisa ter `product_id` e `quantity > 0`
3. **Verifica disponibilidade**: produto precisa estar `available === true`
4. **Verifica estoque**: `stock >= quantity` para cada item
5. **Usa transação**: garante atomicidade (decrementa estoque + cria pedido)
6. **Gera número sequencial**: formato `001`, `002`, etc.
7. **Calcula total**: soma de `price × quantity` de cada item

**Fluxo de status**:
```
recebido → preparando → pronto → entregue
```

#### Usuários e Gestão (`/api/users`) — [userController.js](file:///c:/Users/Aluno/Documents/TCC/TCCv3/TCCv3/backend/src/controllers/userController.js)

| Método | Rota | Auth | Descrição |
|---|---|---|---|
| GET | `/api/users` | Admin | Lista alunos cadastrados |
| GET | `/api/users/emails` | Admin | Lista emails autorizados |
| POST | `/api/users/emails` | Admin | Adiciona email à whitelist |
| DELETE | `/api/users/emails/:id` | Admin | Remove email da whitelist |
| POST | `/api/users/emails/import` | Admin | Importa emails via planilha Excel (.xlsx) |
| GET | `/api/users/reports/summary` | Admin | Relatório: receita total, receita hoje, pedidos hoje |
| GET | `/api/users/geo/polygon` | Auth | Retorna pontos do polígono geográfico |
| PUT | `/api/users/geo/polygon` | Admin | Salva/atualiza polígono geográfico |
| POST | `/api/users/geo/check` | Auth | Verifica se coordenada está dentro do polígono |

**Importação de emails**: usa a lib `xlsx` para ler um arquivo `.xlsx` (via `multer` em memória), extrai a coluna `email`/`Email`/`EMAIL`, filtra apenas `@aluno.etec.sp.gov.br`, e insere no banco ignorando duplicatas.

**Geolocalização (Ray Casting)**: o algoritmo `pontoEstaNoPoligono()` implementa o **ray casting** para determinar se um ponto (lat, lng) está dentro de um polígono definido por N coordenadas GPS. Isso garante que alunos só possam fazer pedidos quando estiverem fisicamente dentro da área da escola.

#### Setup / Seed (`/api/setup-seed`) — [setup.js](file:///c:/Users/Aluno/Documents/TCC/TCCv3/TCCv3/backend/src/routes/setup.js)

Rota auxiliar para popular o banco com dados de demonstração. Protegida por uma chave de segurança (`?key=totemfood2025`). Insere:
- 5 emails autorizados
- 1 admin + 3 alunos
- 6 pontos do polígono geográfico
- 8 produtos de exemplo

> ⚠️ Essa rota é para uso em desenvolvimento/demonstração. O próprio retorno da API avisa: *"REMOVA esta rota por segurança."*

---

## 5. Frontend — React + Vite

### 5.1 Stack e Configuração

| Lib | Versão | Uso |
|---|---|---|
| React | 18.3.1 | UI framework |
| React Router DOM | 6.22.3 | Roteamento SPA |
| Axios | 1.6.8 | Requisições HTTP |
| TailwindCSS | 3.4.1 | Estilização utility-first |
| Vite | 5.1.6 | Build tool + dev server |
| Inter (Google Fonts) | — | Tipografia |

**Proxy em dev**: Vite encaminha `/api` → `http://localhost:3001`.
**Variável de ambiente**: `VITE_API_URL` pode ser definida para apontar ao backend em produção.

### 5.2 Design System (CSS)

Definido em [index.css](file:///c:/Users/Aluno/Documents/TCC/TCCv3/TCCv3/frontend/src/index.css):

- **Fonte**: Inter (Google Fonts)
- **Cores**: sistema do TailwindCSS (blue-600 como primária)
- **Animações customizadas**: `fade-up` (entrada de página), `skeleton` (loading), `toast-in` (notificação)
- **Classes reutilizáveis (`@layer components`)**: `.btn-primary`, `.btn-secondary`, `.btn-danger`, `.btn-ghost`, `.input`, `.select`, `.card`, `.form-label`
- **Scrollbar customizada**: 5px de largura, thumb cinza arredondado
- **Focus visible**: outline azul com offset

### 5.3 Gerenciamento de Estado

#### AuthContext ([AuthContext.jsx](file:///c:/Users/Aluno/Documents/TCC/TCCv3/TCCv3/frontend/src/context/AuthContext.jsx))

Gerencia autenticação global:
- **Estado**: `user` (dados do usuário) e `loading` (carregando do localStorage)
- **Login**: chama a API, salva `accessToken`, `refreshToken` e `user` no localStorage
- **Logout**: chama a API para invalidar refresh token, limpa localStorage
- **Persistência**: ao montar, verifica se há `user` e `accessToken` no localStorage

#### CartContext ([CartContext.jsx](file:///c:/Users/Aluno/Documents/TCC/TCCv3/TCCv3/frontend/src/context/CartContext.jsx))

Gerencia carrinho de compras (estado local, não persiste):
- **`addItem`**: adiciona produto ou incrementa quantidade
- **`removeItem`**: remove item por ID
- **`updateQty`**: atualiza quantidade (remove se ≤ 0)
- **`clearCart`**: limpa o carrinho
- **Computed**: `total` (soma dos preços × quantidades) e `count` (total de itens)

### 5.4 Serviço HTTP ([api.js](file:///c:/Users/Aluno/Documents/TCC/TCCv3/TCCv3/frontend/src/services/api.js))

Instância Axios configurada com:
- `baseURL`: `VITE_API_URL` ou `/api` (proxy do Vite)
- `timeout`: 10 segundos
- **Interceptor de request**: injeta `Bearer {accessToken}` em toda requisição
- **Interceptor de response (401)**: ao receber 401, tenta renovar o access token usando o refresh token. Se falhar, faz logout e redireciona para `/login`

### 5.5 Custom Hooks

| Hook | Arquivo | Função |
|---|---|---|
| `useProducts` | [useProducts.js](file:///c:/Users/Aluno/Documents/TCC/TCCv3/TCCv3/frontend/src/hooks/useProducts.js) | CRUD completo de produtos com estado local |
| `useOrders` | [useOrders.js](file:///c:/Users/Aluno/Documents/TCC/TCCv3/TCCv3/frontend/src/hooks/useOrders.js) | Listagem de pedidos (aluno ou admin) + criação + avanço de status |
| `useToast` | [useToast.js](file:///c:/Users/Aluno/Documents/TCC/TCCv3/TCCv3/frontend/src/hooks/useToast.js) | Controle de notificações toast (exibe 3.5s) |

### 5.6 Roteamento e Proteção de Rotas ([App.jsx](file:///c:/Users/Aluno/Documents/TCC/TCCv3/TCCv3/frontend/src/App.jsx))

```
/                → Redireciona baseado no role (admin → /admin, student → /menu)
/login           → LoginPage (redireciona se já logado)
/register        → RegisterPage (redireciona se já logado)

/menu            → MenuPage        ← Guard (requer autenticação)
/cart            → CartPage         ← Guard
/my-orders       → MyOrdersPage    ← Guard

/admin           → DashboardPage   ← Guard (requer autenticação + role admin)
/admin/products  → ProductsPage    ← Guard admin
/admin/orders    → OrdersPage      ← Guard admin
/admin/users     → UsersPage       ← Guard admin
/admin/emails    → EmailsPage      ← Guard admin
/admin/geo       → GeoPage         ← Guard admin

/*               → Redireciona para /
```

O componente `Guard` verifica:
1. Se está carregando → mostra spinner
2. Se não tem `user` → redireciona para `/login`
3. Se rota é `adminOnly` e `user.role !== 'admin'` → redireciona para `/menu`

### 5.7 Layouts

#### StudentLayout ([StudentLayout.jsx](file:///c:/Users/Aluno/Documents/TCC/TCCv3/TCCv3/frontend/src/layouts/StudentLayout.jsx))
- Header fixo com logo TotemFood
- Navegação: Cardápio, Meus Pedidos
- Botão do carrinho com badge de contagem
- Avatar do usuário com nome
- Botão de logout
- Responsivo: esconde itens de nav em telas pequenas

#### AdminLayout ([AdminLayout.jsx](file:///c:/Users/Aluno/Documents/TCC/TCCv3/TCCv3/frontend/src/layouts/AdminLayout.jsx))
- Sidebar lateral fixa (desktop) ou drawer (mobile)
- Navegação: Dashboard, Pedidos, Produtos, Usuários, E-mails, Área Geo
- Ícones SVG inline para cada item
- Avatar + email do admin no rodapé da sidebar
- Botão de logout aparece no hover
- Botão hamburger em mobile para abrir sidebar

### 5.8 Páginas — Detalhamento

#### LoginPage ([LoginPage.jsx](file:///c:/Users/Aluno/Documents/TCC/TCCv3/TCCv3/frontend/src/pages/LoginPage.jsx))
- Layout split: painel azul de branding (desktop) + formulário
- Campos: email institucional + senha
- Validação frontend: campos obrigatórios
- Redirect por role após login
- Box com credenciais de demonstração
- Enter para submit nos campos

#### RegisterPage ([RegisterPage.jsx](file:///c:/Users/Aluno/Documents/TCC/TCCv3/TCCv3/frontend/src/pages/RegisterPage.jsx))
- Formulário com: nome, email, senha, confirmar senha, série (select), turma (select)
- Validações: email institucional, senha ≥ 6 chars, senhas coincidem
- Tela de sucesso com ícone verde + redirect automático para login (2s)

#### MenuPage ([MenuPage.jsx](file:///c:/Users/Aluno/Documents/TCC/TCCv3/TCCv3/frontend/src/pages/MenuPage.jsx))
- Banner informativo quando cantina está fechada
- Campo de busca por nome
- Filtro por categoria (Todos + categorias dinâmicas dos produtos)
- Grid responsivo (1/2/3 colunas)
- Card de produto com: emoji, nome, descrição, preço (R$), badge de estoque, botão "Adicionar"
- Skeleton loading enquanto carrega

#### CartPage ([CartPage.jsx](file:///c:/Users/Aluno/Documents/TCC/TCCv3/TCCv3/frontend/src/pages/CartPage.jsx))
- Lista de itens com: emoji, nome, preço unitário, controles +/−, subtotal, botão remover
- Total geral
- Seleção de forma de pagamento (PIX, Crédito, Débito, Dinheiro)
- Verificação de geolocalização: checa se aluno está dentro da área da escola
- Estados: idle, checking, ok, far, error
- Botão "Finalizar Pedido" com validações (cantina aberta, dentro da área)
- Redirect para "Meus Pedidos" após sucesso

#### MyOrdersPage ([MyOrdersPage.jsx](file:///c:/Users/Aluno/Documents/TCC/TCCv3/TCCv3/frontend/src/pages/MyOrdersPage.jsx))
- Lista de pedidos do aluno, ordenados por data (mais recente primeiro)
- Card por pedido com: número, badge de status, data/hora, itens, método pagamento, total
- Destaque especial quando pedido está "pronto" (banner verde: "Retire na cantina")
- **Auto-refresh a cada 30 segundos** para atualizar status em tempo real
- Botão manual de atualizar

#### DashboardPage ([DashboardPage.jsx](file:///c:/Users/Aluno/Documents/TCC/TCCv3/TCCv3/frontend/src/pages/admin/DashboardPage.jsx))
- 4 StatCards: Receita Hoje, Pedidos Hoje, Receita Total, Alunos
- Card "Status dos Pedidos" com contagem por status
- Card "Mais Vendidos" com ranking de produtos
- Card "Alertas de Estoque" com produtos esgotados e com estoque baixo
- Tabela "Pedidos Recentes" (últimos 8 pedidos)

#### ProductsPage ([ProductsPage.jsx](file:///c:/Users/Aluno/Documents/TCC/TCCv3/TCCv3/frontend/src/pages/admin/ProductsPage.jsx))
- Formulário inline para criar/editar produto (campos: nome, descrição, preço, emoji, estoque, estoque mínimo, categoria)
- Tabela com todos os produtos: emoji + nome, categoria, preço, badge de estoque, status (ativo/inativo)
- Ações por produto: +Estoque, Editar, Remover
- Modal de reposição de estoque (quantidade a adicionar)
- Modal de confirmação de remoção

#### OrdersPage ([OrdersPage.jsx](file:///c:/Users/Aluno/Documents/TCC/TCCv3/TCCv3/frontend/src/pages/admin/OrdersPage.jsx))
- Filtros por status (Todos, Recebido, Preparando, Pronto, Entregue)
- Card por pedido: número, badge status, aluno, série/turma, data, itens, pagamento, total
- Botão para avançar status (ex: "→ Preparando", "→ Pronto")
- Botão de atualizar lista

#### UsersPage ([UsersPage.jsx](file:///c:/Users/Aluno/Documents/TCC/TCCv3/TCCv3/frontend/src/pages/admin/UsersPage.jsx))
- Campo de busca por nome ou email
- Tabela com: avatar (inicial), nome, email, série, turma, data de cadastro
- Filtragem em tempo real

#### EmailsPage ([EmailsPage.jsx](file:///c:/Users/Aluno/Documents/TCC/TCCv3/TCCv3/frontend/src/pages/admin/EmailsPage.jsx))
- Seção "Adicionar manualmente": input + botão
- Seção "Importar planilha Excel": upload de .xlsx via botão
- Tabela com todos os emails autorizados + botão "Remover" por email
- Modal de confirmação de remoção

#### GeoPage ([GeoPage.jsx](file:///c:/Users/Aluno/Documents/TCC/TCCv3/TCCv3/frontend/src/pages/admin/GeoPage.jsx))
- Card explicativo de como funciona o sistema geográfico
- Lista editável de pontos (latitude + longitude) com numeração
- Botões: adicionar ponto, remover ponto (mínimo 3)
- Botão "Salvar polígono"
- Seção "Testar localização": usa GPS do navegador para verificar se está dentro da área

### 5.9 Componentes UI Reutilizáveis

| Componente | Descrição |
|---|---|
| **Badge** | Badge com variantes de cor (blue, red, green, amber, gray, purple) + dot opcional |
| **EmptyState** | Ícone + título + descrição + ação opcional para estados vazios |
| **Modal** | Overlay + backdrop blur + conteúdo + botões Cancelar/Confirmar. Fecha com ESC |
| **Skeleton** | 3 variantes: `SkeletonCard`, `SkeletonTable(rows, cols)`, `SkeletonStat` |
| **StatCard** | Card com label, valor grande, subtexto e ícone colorido |
| **Toast** | Notificação fixa no canto inferior direito. Variantes: success, error, warning, info |

---

## 6. Fluxos Principais de Negócio

### 6.1 Fluxo do Aluno

```mermaid
graph TD
    A["Aluno acessa o sistema"] --> B{"Tem conta?"}
    B -- Não --> C["Cadastro (email na whitelist)"]
    C --> D["Login"]
    B -- Sim --> D
    D --> E["Cardápio"]
    E --> F["Adiciona itens ao carrinho"]
    F --> G["Carrinho"]
    G --> H["Seleciona pagamento"]
    H --> I["Verifica geolocalização"]
    I --> J{"Dentro da área?"}
    J -- Sim --> K["Finaliza pedido"]
    J -- Não --> L["Bloqueado"]
    K --> M["Meus Pedidos (acompanha status)"]
    M --> N["Notificação: 'Pedido pronto!'"]
    N --> O["Retira na cantina"]
```

### 6.2 Fluxo do Admin

```mermaid
graph TD
    A["Admin faz login"] --> B["Dashboard"]
    B --> C["Visualiza KPIs e alertas"]
    C --> D{"O que fazer?"}
    D --> E["Gerenciar Produtos (CRUD + estoque)"]
    D --> F["Gerenciar Pedidos (avançar status)"]
    D --> G["Gerenciar Emails (whitelist)"]
    D --> H["Gerenciar Área Geo (polígono)"]
    D --> I["Visualizar Usuários"]
    F --> J["Recebido → Preparando → Pronto → Entregue"]
```

---

## 7. Variáveis de Ambiente

### Backend (`.env`)

| Variável | Valor de exemplo | Descrição |
|---|---|---|
| `PORT` | `3001` | Porta do servidor Express |
| `JWT_SECRET` | `totemfood_secret_super_seguro_123` | Chave para assinar access tokens |
| `JWT_REFRESH_SECRET` | `totemfood_refresh_secret_123` | Chave para assinar refresh tokens |
| `DATABASE_URL` | `postgresql://...@neon.tech/neondb?sslmode=require` | String de conexão PostgreSQL |
| `FRONTEND_URL` | `https://totem-food.vercel.app` | URL do frontend (para CORS) |

### Frontend (opcionais via Vite)

| Variável | Descrição |
|---|---|
| `VITE_API_URL` | URL base da API em produção (se não usar proxy) |

---

## 8. Scripts Disponíveis

### Backend

```bash
npm run dev      # Inicia com nodemon (hot reload)
npm start        # Inicia em produção
npm run migrate  # Executa migrations do Knex
npm run seed     # Executa seeds do Knex
```

### Frontend

```bash
npm run dev      # Servidor Vite (porta 5173)
npm run build    # Build de produção
npm run preview  # Preview do build
```

---

## 9. Dependências Principais

### Backend

| Pacote | Uso |
|---|---|
| `express` | Framework HTTP |
| `cors` | Middleware de CORS |
| `dotenv` | Variáveis de ambiente |
| `knex` | Query builder / migrations |
| `pg` | Driver PostgreSQL |
| `mysql2` | Driver MySQL (não usado atualmente) |
| `bcryptjs` | Hash de senhas |
| `jsonwebtoken` | JWT (access + refresh tokens) |
| `multer` | Upload de arquivos (import de emails) |
| `xlsx` | Leitura de planilhas Excel |
| `nodemon` | Hot reload em desenvolvimento |

### Frontend

| Pacote | Uso |
|---|---|
| `react` + `react-dom` | Framework UI |
| `react-router-dom` | Roteamento SPA |
| `axios` | Cliente HTTP |
| `tailwindcss` + `postcss` + `autoprefixer` | Estilização |
| `@vitejs/plugin-react` | Plugin Vite para React |
| `vite` | Build tool |
