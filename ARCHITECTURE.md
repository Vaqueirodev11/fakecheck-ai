# FakeCheck AI — Arquitetura do Sistema

## Fluxograma Mermaid

```mermaid
flowchart TD
    U([Usuário]) --> FE[Next.js 15 Frontend]

    FE -->|POST /api/auth/login| AUTH[Auth Controller]
    FE -->|POST /api/analysis| AN[Analysis Controller]
    FE -->|GET /api/dashboard/stats| DB[Dashboard Controller]

    AUTH -->|bcrypt + JWT| PG[(PostgreSQL)]
    AN --> GS[Grok Service]
    GS -->|API xAI grok-3| GROK[[Grok AI + Web Search]]
    GROK -->|JSON análise| GS
    GS --> AN
    AN -->|Prisma ORM| PG
    DB -->|Prisma ORM| PG

    PG --> AN
    AN --> FE

    subgraph Security ["🔒 Camada de Segurança"]
        RL[Rate Limiter]
        HM[Helmet.js Headers]
        VL[Input Validation]
        XS[XSS Sanitization]
        JW[JWT Auth Middleware]
    end

    FE --> RL
    RL --> HM
    HM --> VL
    VL --> JW
```

## Arquitetura em Camadas

```
┌─────────────────────────────────────────┐
│         PRESENTATION LAYER              │
│  Next.js 15 + React + Tailwind + Recharts│
│  Login | Register | Analyze | Result    │
│  Dashboard | History | Ethics           │
└─────────────┬───────────────────────────┘
              │ HTTPS / JSON API
┌─────────────▼───────────────────────────┐
│           API LAYER (Express)           │
│  Rate Limiting | Helmet | CORS | JWT    │
│  /api/auth | /api/analysis | /api/dash  │
└─────────────┬───────────────────────────┘
              │
┌─────────────▼───────────────────────────┐
│         BUSINESS LOGIC LAYER            │
│  Controllers | Services | Validators    │
│  Grok Service (AI Analysis)             │
└──────┬──────────────────┬───────────────┘
       │                  │
┌──────▼──────┐    ┌──────▼──────────────┐
│  PostgreSQL  │    │    xAI Grok API     │
│  via Prisma  │    │  (Web Search + LLM) │
└─────────────┘    └─────────────────────┘
```

## Modelo de Dados

```
users
  ├── id (cuid)
  ├── name
  ├── email (unique)
  ├── password (bcrypt)
  └── createdAt

analyses
  ├── id (cuid)
  ├── userId (FK → users)
  ├── originalText
  ├── sourceUrl (optional)
  ├── score (0-100)
  ├── classification (VERDADEIRA|FALSA|INCONCLUSIVA)
  ├── aiSummary
  ├── aiReport (JSON)
  │   ├── mainClaims[]
  │   ├── favorableEvidence[]
  │   ├── contraryEvidence[]
  │   ├── aiOpinion
  │   ├── sensationalistLanguage
  │   ├── emotionalManipulation
  │   └── disinformationSignals[]
  ├── processingTime
  └── createdAt

sources
  ├── id (cuid)
  ├── analysisId (FK → analyses)
  ├── sourceName
  ├── sourceUrl
  ├── credibility (alta|média|baixa)
  └── snippet
```

## APIs REST

| Método | Rota                   | Auth | Descrição                      |
|--------|------------------------|------|-------------------------------|
| POST   | /api/auth/register     | —    | Cadastro de usuário            |
| POST   | /api/auth/login        | —    | Login e geração de JWT         |
| GET    | /api/auth/me           | JWT  | Dados do usuário autenticado   |
| POST   | /api/analysis          | JWT  | Criar nova análise com IA      |
| GET    | /api/analysis          | JWT  | Listar análises (paginado)     |
| GET    | /api/analysis/:id      | JWT  | Detalhes de uma análise        |
| DELETE | /api/analysis/:id      | JWT  | Excluir uma análise            |
| GET    | /api/dashboard/stats   | JWT  | Estatísticas e gráficos        |
| GET    | /health                | —    | Health check do servidor       |

## Tecnologias e Justificativas

| Camada        | Tecnologia         | Justificativa                                    |
|---------------|--------------------|--------------------------------------------------|
| Frontend      | Next.js 15         | SSR/SSG, App Router, performance, Vercel native  |
| UI            | Tailwind + shadcn  | Design system consistente, dark mode nativo       |
| Gráficos      | Recharts           | Leve, responsivo, integração React nativa        |
| Backend       | Express + TypeScript | Flexível, tipado, ecossistema maduro            |
| ORM           | Prisma             | Type-safe, migrações automáticas, schema-first   |
| Banco         | PostgreSQL          | ACID, JSON nativo, confiável para produção       |
| IA            | xAI Grok           | Web search integrado, análise em tempo real      |
| Auth          | JWT + bcrypt       | Stateless, escalável, seguro                     |
| Deploy BE     | Railway            | PostgreSQL gerenciado, deploy automático via Git |
| Deploy FE     | Vercel             | Edge network, preview deploys, integração Next   |
