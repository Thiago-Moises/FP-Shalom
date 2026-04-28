# FP Shalom - Gestao de Formacao Pessoal

Aplicacao web em React para apoio a formadores, com cadastro de formandos, criacao de agendas, consulta de formacoes e integracao opcional com Google Agenda.

## Visao geral

O sistema foi pensado para que cada usuario logado atue como formador.

Principais funcionalidades:

- Login local com primeiro acesso e troca obrigatoria de senha
- Recuperacao de senha
- Cadastro de formandos
- Visibilidade isolada por usuario: cada formador ve apenas os proprios formandos e agendas
- Criacao de agendas de formacao
- Consulta de formacoes por periodo e por formando
- Acoes sobre agendas: remarcar, cancelar com justificativa e marcar como realizada
- Integracao opcional com Google Agenda

## Tecnologias

- React
- Vite
- React Router
- Node.js
- Express
- Google Calendar API

## Estrutura do projeto

```text
C:\FPShalom
|- image/
|- server/
|  |- data/
|  \- index.js
|- src/
|  |- App.jsx
|  |- main.jsx
|  \- styles.css
|- .env.example
|- package.json
|- vite.config.js
```

## Requisitos

- Node.js 18 ou superior
- npm

## Instalacao

No diretorio do projeto:

```bash
npm install
```

## Execucao local

Para subir frontend e backend juntos:

```bash
npm run dev
```

Isso inicia:

- Frontend Vite em `http://localhost:5173`
- Backend Express em `http://localhost:4000`

## Build

```bash
npm run build
```

## Autenticacao atual

O sistema possui autenticacao local em `localStorage`.

Fluxo atual:

- O usuario pode criar conta informando apenas e-mail
- O sistema gera uma senha temporaria
- No primeiro acesso, a troca de senha e obrigatoria
- Existe fluxo de `Esqueci minha senha`

Observacao:

- Essa autenticacao e local e adequada para desenvolvimento/prototipo
- Para producao, o ideal e migrar usuarios, sessoes e permissoes para backend/banco de dados

## Regra de visibilidade

Cada usuario logado e tratado como formador.

Regras:

- O formando cadastrado fica vinculado ao usuario que o criou
- Apenas esse usuario visualiza o formando
- As agendas seguem a mesma logica de visibilidade
- Dashboard e consultas mostram apenas dados do usuario autenticado

## Funcionalidades principais

### 1. Cadastro de formando

Campos principais:

- Nome do formando
- Data de nascimento
- Estado civil
- Modalidade
- Nivel
- Data de ingresso
- Contato
- E-mail

### 2. Criacao de agenda

Campos principais:

- Data e hora da formacao
- Formando
- Modelo
- Local da formacao, quando presencial

Ao salvar:

- A agenda e criada com status `Agendada`
- Se a integracao com Google Agenda estiver ativa, o evento tambem pode ser criado no calendario do usuario

### 3. Consulta de formacoes

Permite consultar:

- Formacoes agendadas
- Formacoes realizadas

Filtros:

- Periodo no formato `MM/AAAA`
- Nome do formando opcional

Acoes disponiveis para agenda agendada:

- Cancelar formacao
- Remarcar formacao
- Realizada

Ao cancelar:

- O sistema exige preenchimento da `Justificativa`

## Google Agenda

O projeto ja possui uma base de integracao real com Google Agenda.

### Variaveis de ambiente

Crie um arquivo `.env` com base em `.env.example`.

Exemplo:

```env
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
GOOGLE_REDIRECT_URI=http://localhost:4000/api/google/callback
FRONTEND_URL=http://localhost:5173
PORT=4000
VITE_API_URL=http://localhost:4000
```

### O que a integracao faz

Backend em `server/index.js`:

- Gera URL de autorizacao OAuth do Google
- Recebe callback do Google
- Armazena tokens localmente em `server/data/google-connections.json`
- Cria eventos no Google Calendar
- Atualiza eventos remarcados
- Remove eventos cancelados

### Fluxo resumido

1. O usuario informa o e-mail no login
2. Clica em `Acessar com a minha conta Google`
3. O backend gera a URL OAuth
4. O usuario autoriza no Google
5. O backend salva os tokens
6. Novas agendas podem ser sincronizadas com o calendario do usuario

### Observacoes importantes

- A integracao depende de credenciais validas no Google Cloud
- A Calendar API precisa estar habilitada
- O redirect URI configurado no Google Cloud deve ser igual ao do `.env`

## Persistencia atual

Hoje os dados sao persistidos assim:

- Frontend:
  - `localStorage` para usuarios, sessao, formandos e agendas
- Backend:
  - arquivo local `server/data/google-connections.json` para tokens Google

Para producao, o recomendado e substituir por banco de dados e armazenamento seguro de credenciais.

## Scripts disponiveis

```bash
npm run dev
npm run dev:client
npm run dev:server
npm run build
npm run preview
```

## Arquivos principais

- [src/App.jsx](C:/FPShalom/src/App.jsx)
- [src/styles.css](C:/FPShalom/src/styles.css)
- [server/index.js](C:/FPShalom/server/index.js)
- [.env.example](C:/FPShalom/.env.example)
- [package.json](C:/FPShalom/package.json)

## Proximos passos sugeridos

- Migrar autenticacao para backend
- Persistir dados em banco de dados
- Criar listagem de formandos
- Exibir historico completo de cancelamentos com justificativa
- Exibir status visual da integracao Google por usuario
- Implementar logout explicito
