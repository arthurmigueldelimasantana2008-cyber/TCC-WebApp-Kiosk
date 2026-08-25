# TotemFood

Sistema de vendas para cantinas escolares — projeto de conclusão de curso (Desenvolvimento de Sistemas) da Etec Rosa Perrone Scavone. Alunos fazem pedidos pelo celular (ou por um totem físico na cantina), acompanham o status em tempo quase real e pagam via PIX, cartão ou dinheiro; administradores gerenciam produtos, estoque, pedidos, e-mails autorizados e a área geográfica liberada para pedidos.

## Stack

| Camada | Tecnologia |
|---|---|
| Frontend | React 18 + Vite + TailwindCSS |
| Backend | Node.js + Express (ESM) |
| Banco de dados | PostgreSQL ([Neon](https://neon.tech), serverless) |
| ORM / migrations | Knex.js |
| Autenticação | JWT (access token 15min + refresh token 30 dias) |

## Estrutura

```
backend/    API REST (Express + Knex)
frontend/   SPA (React + Vite)
```

Documentação técnica completa (arquitetura, endpoints, fluxos de negócio) fica fora deste repositório, na pasta compartilhada de documentação do projeto.

## Rodando localmente

Pré-requisitos: Node.js 18+ e uma string de conexão PostgreSQL (Neon ou local).

### Backend

```bash
cd backend
npm install
```

Crie um `backend/.env` com:

```
PORT=3001
JWT_SECRET=<uma string aleatória longa>
JWT_REFRESH_SECRET=<outra string aleatória longa>
SETUP_SEED_KEY=<uma string aleatória, usada só para popular o banco em dev>
DATABASE_URL=postgresql://usuario:senha@host/banco?sslmode=require
FRONTEND_URL=http://localhost:5173
```

```bash
npm run migrate   # cria as tabelas
npm run seed      # popula com dados de demonstração (admin, aluno, produtos)
npm run dev       # inicia em http://localhost:3001 com hot reload
```

### Frontend

```bash
cd frontend
npm install
npm run dev       # inicia em http://localhost:5173
```

O Vite já faz proxy de `/api` para `http://localhost:3001` em desenvolvimento.

### Credenciais de demonstração (após `npm run seed`)

| Perfil | Email | Senha |
|---|---|---|
| Admin | `admin@totemfood.com.br` | `admin123` |
| Aluno | `ana@aluno.etec.sp.gov.br` | `aluno123` |

## Scripts

**Backend**: `npm run dev` (hot reload), `npm start` (produção), `npm run migrate`, `npm run seed`.
**Frontend**: `npm run dev`, `npm run build`, `npm run preview`.

## Regras de negócio principais

- Cadastro de aluno exige e-mail institucional (`@aluno.etec.sp.gov.br`) previamente autorizado por um admin.
- Pedidos só são aceitos das 09:00 às 15:30 (horário de São Paulo).
- A finalização do pedido pode ser restrita a uma área geográfica (raio da escola), verificada por geolocalização (ray casting sobre um polígono cadastrado pelo admin).
- Status do pedido: `recebido → preparando → pronto → entregue`, podendo ser interrompido por `cancelado` (restaura o estoque).

## Segurança

- Senhas com hash `bcrypt`.
- Headers de segurança via `helmet`.
- Rate limiting em `/api/auth` (20 requisições / 15 min).
- `.env` nunca deve ser commitado (já está no `.gitignore`).

Este projeto é acadêmico; antes de qualquer uso em produção real, revise a lista de melhorias de segurança pendentes na documentação técnica do projeto (sanitização de input, audit log, invalidação de access token no logout, etc.).
