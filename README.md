# Teste Back-end Node.js

API de cadastro desenvolvida em Node.js + TypeScript, com foco em:
- endpoint principal de registro,
- persistencia em MySQL,
- validacao forte com Zod,
- arquitetura em camadas.

## Tecnologias

- Node.js
- TypeScript
- Express
- MySQL 5.6
- mysql2/promise
- Zod
- Docker e Docker Compose

## Pre-requisitos

- Node.js 20+
- npm 9+
- Docker
- Docker Compose

## Arquitetura do projeto

Estrutura atual:

```text
src/
  index.ts
  routes/
    index.ts
  config/
    database/
      connection-db.ts
      run-migrations.ts
      migrations/
        001_create_table_registrations.sql
    errors/
      AppError.ts
      BadRequest.ts
      Conflict.ts
      Forbidden.ts
      NotFound.ts
      Unauthorized.ts
      error-handler.ts
  modules/
    registration/
      dtos/
        create-registration.dto.ts
      interfaces/
        registration.repository.interface.ts
      repositories/
        registration.repository.ts
      services/
        create-registration.service.ts
      http/
        controllers/
          create-registration.controller.ts
        routes/
          registration.routes.ts
  utils/
    zod-validation.utils.ts
```

Responsabilidades:
- `routes`: composicao das rotas da aplicacao.
- `controller`: recebe `request`, delega ao service e retorna resposta.
- `service`: validacao com DTO (Zod) + regras de negocio.
- `repository`: acesso ao banco (queries SQL parametrizadas).
- `config/database`: conexao e runner de migrations SQL.
- `config/errors`: padronizacao de erros da aplicacao.

## Variaveis de ambiente

As variaveis devem ser configuradas apenas localmente no arquivo `.env`.

Use o arquivo `.env-exemple` como padrao:

```bash
cp .env-exemple .env
```

Depois, preencha o `.env` seguindo exatamente a mesma estrutura/chaves definidas no `.env-exemple`.

Observacoes importantes:
- execucao com Docker: o `docker-compose.yml` sobrescreve `MYSQLDB_HOST` para `mysqldb` e `MYSQLDB_PORT` para `3306` dentro do container da API.
- execucao local (fora do container): a API usa os valores do `.env` (ex.: `MYSQLDB_HOST=localhost` e `MYSQLDB_PORT=3306`).
- se a porta `3306` estiver ocupada na sua maquina, altere apenas o `MYSQLDB_PORT` no `.env` (ex.: `3307`).

## Como rodar o projeto

### 1) Com Docker (recomendado)

Subir API + MySQL:

```bash
docker compose up --build
```

Em outro terminal, executar migrations:

```bash
docker compose exec backend npm run migrate
```

API disponivel em:
- `http://localhost:3333`

Healthcheck:
- `GET /ping`

### 2) Local (API fora do container)

Subir apenas o MySQL:

```bash
docker compose up -d mysqldb
```

Instalar dependencias:

```bash
npm install
```

Rodar migrations:

```bash
npm run migrate
```

Iniciar API:

```bash
npm start
```

## Migrations

As migrations sao arquivos SQL em:

- `src/config/database/migrations`

O comando:

```bash
npm run migrate
```

executa o runner que:
- cria a tabela `migrations` (controle),
- aplica arquivos `.sql` em ordem alfabetica,
- nao reaplica migrations ja executadas.

## Testes

Os testes unitarios usam apenas recursos nativos do Node (`node:test` + `assert`) com dados mockados.

Rodar testes:

```bash
npm test
```

Rodar validacao de tipos dos testes:

```bash
npm run test:typecheck
```

Observacoes:
- os testes nao dependem de banco de dados real;
- os testes rodam de forma separada da aplicacao (`npm start` nao executa testes automaticamente).

## Endpoint principal

### `POST /registrations`

Exemplo de payload:

```json
{
  "profileType": "company",
  "cnpj": "12345678000195",
  "responsibleCpf": "12345678909",
  "name": "Empresa Exemplo",
  "cellphone": "11999999999",
  "phone": "1133334444",
  "email": "contato@empresa.com",
  "confirmEmail": "contato@empresa.com",
  "zipCode": "01001000",
  "street": "Praca da Se",
  "number": "100",
  "complement": "Sala 1",
  "city": "Sao Paulo",
  "neighborhood": "Se",
  "state": "SP",
  "termsAccepted": true
}
```

## Scripts

- `npm start`: sobe API em modo desenvolvimento com `ts-node-dev`.
- `npm run start:docker`: comando de start usado no container.
- `npm run migrate`: executa migrations SQL.
- `npm test`: executa os testes unitarios.
- `npm run test:typecheck`: valida a tipagem dos arquivos de teste.
