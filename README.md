# FakeCheck AI

![Node.js](https://img.shields.io/badge/Node.js-22.x-339933?logo=node.js&logoColor=white)
![Next.js](https://img.shields.io/badge/Next.js-15-000000?logo=next.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-yellow)

Sistema público de verificação de fatos (fact-checking) com inteligência artificial. Analisa textos e URLs em tempo real, pesquisando na web para determinar a veracidade de notícias e alegações.

---

## Como funciona

1. O usuário acessa `/analyze` e cola um texto ou uma URL
2. O frontend envia `POST /api/analysis` com o conteúdo
3. Se for URL, o backend faz fetch do HTML e extrai o texto puro via axios
4. O modelo Grok-3 (xAI) executa buscas reais na web via `web_search`
5. O resultado é salvo em `sessionStorage` com um ID baseado em timestamp
6. O usuário é redirecionado para `/result/:id` com o relatório completo

O relatório exibe: score de veracidade (0-100), classificação (VERDADEIRA / FALSA / INCONCLUSIVA), alegações identificadas, evidências favoráveis e contrárias, parecer da IA e fontes verificadas com URLs.

---

## Pré-requisitos

- Node.js 18 ou superior
- npm 9 ou superior
- Chave de API da xAI (Grok) — obtenha em [console.x.ai](https://console.x.ai)
- Docker e Docker Compose (opcional)

---

## Instalação

### Sem Docker

**1. Clone o repositório**

```bash
git clone <url-do-repositorio>
cd fakecheck-ai
```

**2. Configure e inicie o backend**

```bash
cd backend
cp .env.example .env
# Edite o .env com suas credenciais (veja seção de variáveis de ambiente)
npm install
npm run dev
```

**3. Configure e inicie o frontend** (em outro terminal)

```bash
cd frontend
cp .env.local.example .env.local
# Edite o .env.local com a URL do backend
npm install
npm run dev
```

O frontend estará disponível em `http://localhost:3000` e o backend em `http://localhost:3001`.

### Com Docker

```bash
# Na raiz do projeto
cp backend/.env.example backend/.env
# Edite backend/.env com suas credenciais

docker-compose up
```

---

## Variáveis de ambiente

### Backend — `backend/.env`

| Variável | Obrigatória | Descrição | Exemplo |
|---|---|---|---|
| `XAI_API_KEY` | Sim | Chave de API da xAI (Grok) | `xai-abc123...` |
| `PORT` | Não | Porta do servidor Express | `3001` |
| `CORS_ORIGIN` | Não | Origem permitida para CORS | `http://localhost:3000` |

### Frontend — `frontend/.env.local`

| Variável | Obrigatória | Descrição | Exemplo |
|---|---|---|---|
| `NEXT_PUBLIC_API_URL` | Sim | URL base do backend | `http://localhost:3001` |

---

## Estrutura de pastas

```
fakecheck-ai/
├── backend/
│   ├── src/
│   │   ├── index.ts                    # Express app, middlewares e rate limiting
│   │   ├── controllers/
│   │   │   └── analysis.controller.ts  # Validação de input e orquestração
│   │   ├── routes/
│   │   │   └── analysis.routes.ts      # POST /api/analysis com express-validator
│   │   └── services/
│   │       └── grok.service.ts         # Integração xAI Responses API + fetch de URL
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx                # Redireciona para /analyze
│   │   │   ├── analyze/page.tsx        # Página principal de análise
│   │   │   ├── result/[id]/page.tsx    # Relatório de resultado
│   │   │   └── etica/page.tsx          # Página de ética e LGPD
│   │   ├── components/
│   │   │   ├── Navbar.tsx
│   │   │   ├── ScoreGauge.tsx          # Gauge SVG circular do score
│   │   │   └── ClassificationBadge.tsx
│   │   ├── services/api.ts             # Wrapper de fetch para o backend
│   │   ├── lib/utils.ts                # Utilitários: cn, formatDate, labels
│   │   └── types/index.ts              # Tipos: Analysis, Source, AiReport
│   └── package.json
├── docker-compose.yml
└── .gitignore
```

---

## Endpoints da API

### `POST /api/analysis`

Analisa um texto ou o conteúdo de uma URL e retorna o relatório de fact-checking.

**Request**

```json
// Análise por texto
{
  "text": "Vacinas causam autismo, segundo novo estudo publicado em Harvard."
}

// Análise por URL
{
  "url": "https://exemplo.com/noticia-suspeita"
}
```

**Response (200 OK)**

```json
{
  "score": 8,
  "classification": "FALSA",
  "summary": "A alegação de que vacinas causam autismo não possui respaldo científico...",
  "claims": [
    "Vacinas causam autismo",
    "Estudo publicado em Harvard confirma a relação"
  ],
  "evidencesFor": [],
  "evidencesAgainst": [
    "O estudo original de Wakefield (1998) foi retratado e o autor perdeu o registro médico.",
    "Múltiplos estudos com milhões de crianças não encontraram associação."
  ],
  "aiReport": "A alegação é uma das desinformações médicas mais conhecidas e refutadas...",
  "sources": [
    {
      "title": "WHO — Vaccine safety: Autism",
      "url": "https://www.who.int/...",
      "relevance": "Alta"
    }
  ],
  "analyzedAt": "2026-06-18T14:30:00.000Z"
}
```

**Erros possíveis**

| Código | Descrição |
|---|---|
| `400` | Input inválido — texto vazio, URL malformada ou ausência de campo obrigatório |
| `429` | Rate limit excedido — máximo 20 análises por hora por IP |
| `500` | Erro interno ou falha na comunicação com a API da xAI |

---

### `GET /health`

Verifica se o servidor está em execução.

**Response (200 OK)**

```json
{
  "status": "ok",
  "timestamp": "2026-06-18T14:30:00.000Z"
}
```

---

## Segurança

- **Helmet.js** — define headers HTTP de segurança (CSP, HSTS, X-Frame-Options, etc.)
- **CORS** — origem configurável via variável de ambiente; bloqueia requisições não autorizadas
- **Rate limiting** — 100 requisições / 15 min por IP (global) + 20 análises / hora por IP (rota de análise)
- **Sanitização XSS** — todo input de texto é sanitizado com a biblioteca `xss` antes do processamento
- **Validação de input** — `express-validator` valida e normaliza campos antes de chegarem ao controller
- **Truncamento** — inputs são limitados a 50.000 caracteres para prevenir abusos

---

## Stack tecnológica

| Camada | Tecnologia |
|---|---|
| Frontend | Next.js 15, React 19, TypeScript, Tailwind CSS |
| Backend | Express.js, TypeScript, Node.js |
| IA | Grok-3 (xAI) via Responses API com `web_search` |
| Fetch de URLs | axios + extração de texto puro |
| Segurança | Helmet, express-rate-limit, xss, express-validator |
| Containerização | Docker, Docker Compose |
| Armazenamento | Nenhum — sistema stateless; estado salvo em `sessionStorage` |

---

## Por que Responses API em vez de Chat Completions?

A API `chat.completions.create` não executa buscas reais — o modelo gera fontes a partir do treinamento, o que pode resultar em URLs inventadas e informações desatualizadas. A `responses.create` com `tools: [{ type: "web_search" }]` executa buscas reais no momento da análise, retornando URLs verificadas e conteúdo atual, tornando o fact-checking genuinamente confiável.

---

## Licença

MIT
