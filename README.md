# API Raízes do Nordeste

API Back-End para a rede de lanchonetes **Raízes do Nordeste** — Projeto Multidisciplinar (Trilha Back-End).

## Tecnologias

- Node.js + TypeScript
- Express.js
- Prisma ORM
- PostgreSQL
- JWT + bcrypt
- Swagger/OpenAPI

## Pré-requisitos

- Node.js 18+
- PostgreSQL 14+
- npm

## Como executar

1. Clone o repositório:
   git clone https://github.com/Augusto2306/raizes-nordeste-api.git
   cd raizes-nordeste-api

2. Instale as dependências:
   npm install

3. Configure o banco no arquivo .env:
   DATABASE_URL="postgresql://postgres:SUA_SENHA@localhost:5432/raizes_nordeste"

4. Execute as migrations:
   npx prisma migrate dev --name init

5. Popule o banco com dados de teste:
   npx ts-node prisma/seed.ts

6. Inicie o servidor:
   npm run dev

7. Acesse a documentação Swagger:
   http://localhost:3000/api-docs

## Endpoints

| Método | Rota | Autenticação |
|--------|------|--------------|
| POST | /auth/login | Pública |
| GET | /unidades | JWT |
| GET | /produtos?unidadeId= | JWT |
| POST | /pedidos | JWT |
| GET | /pedidos | JWT |
| PATCH | /pedidos/:id/status | JWT |
| POST | /pagamentos/webhook | Pública |
| GET | /fidelidade/saldo | JWT |
| GET | /estoque?unidadeId= | GERENTE/ADMIN |

## Testes

A coleção de testes está disponível no arquivo `postman_collection.json`.