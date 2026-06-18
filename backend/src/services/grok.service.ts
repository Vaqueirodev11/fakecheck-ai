import OpenAI from 'openai';
import axios from 'axios';

const client = new OpenAI({
  apiKey: process.env.XAI_API_KEY,
  baseURL: 'https://api.x.ai/v1',
});

export interface GrokAnalysisResult {
  score: number;
  classification: 'VERDADEIRA' | 'FALSA' | 'INCONCLUSIVA';
  summary: string;
  mainClaims: string[];
  favorableEvidence: string[];
  contraryEvidence: string[];
  sources: Array<{ name: string; url: string; credibility: string; snippet: string }>;
  aiOpinion: string;
  sensationalistLanguage: boolean;
  emotionalManipulation: boolean;
  disinformationSignals: string[];
}

function buildSystemPrompt(): string {
  const dataAtual = new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' });
  return `Você é um especialista em verificação de fatos (fact-checker) com acesso à internet e capacidade de busca na web em tempo real. A data de hoje é ${dataAtual}. Analise conteúdos e retorne análises em JSON válido. Seja objetivo, preciso e imparcial. Sempre pesquise na web antes de concluir. Nunca classifique uma data como impossível sem verificar se ela é anterior ou posterior à data atual.`;
}

function buildAnalysisPrompt(text: string): string {
  const dataAtual = new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' });

  return `Você é um especialista em fact-checking. DATA DE HOJE: ${dataAtual}.

CONTEÚDO A ANALISAR:
"""
${text}
"""

INSTRUÇÕES OBRIGATÓRIAS:
1. Use a ferramenta de busca na web para pesquisar as alegações em fontes confiáveis (portais jornalísticos, agências de notícias, sites oficiais de tribunais, prefeituras, etc.).
2. Verifique os fatos com base em resultados reais da busca, não apenas no seu conhecimento de treino.
3. Avalie a temporalidade corretamente: hoje é ${dataAtual}. Eventos de 2025 são passado recente. Julgamentos de 2026 por crimes de 2025 são completamente normais — isso NÃO é sinal de desinformação.
4. Só classifique como FALSA se houver contradição direta com fontes verificadas. Em caso de dúvida, use INCONCLUSIVA.
5. Inclua nas fontes apenas URLs reais encontradas na busca.

Retorne APENAS um JSON válido com esta estrutura:
{
  "score": <número de 0 a 100>,
  "classification": <"VERDADEIRA" | "FALSA" | "INCONCLUSIVA">,
  "summary": "<resumo da notícia em 2-3 frases>",
  "mainClaims": ["<alegação 1>", "<alegação 2>"],
  "favorableEvidence": ["<evidência favorável encontrada na busca>"],
  "contraryEvidence": ["<evidência contrária encontrada na busca>"],
  "sources": [
    {
      "name": "<nome da fonte>",
      "url": "<url real encontrada na busca>",
      "credibility": "<alta|média|baixa>",
      "snippet": "<trecho relevante>"
    }
  ],
  "aiOpinion": "<parecer detalhado em 3-5 parágrafos explicando a decisão com base nos resultados da busca>",
  "sensationalistLanguage": <true|false>,
  "emotionalManipulation": <true|false>,
  "disinformationSignals": ["<sinal real de desinformação, se houver>"]
}

CRITÉRIOS DE PONTUAÇÃO:
- 0-20: Muito provavelmente falsa (contradições claras com fontes verificadas)
- 21-40: Baixa confiabilidade (informações parcialmente incorretas segundo fontes)
- 41-60: Inconclusiva (não verificável ou informações conflitantes)
- 61-80: Provavelmente verdadeira (maioria das fontes confirma)
- 81-100: Alta confiabilidade (múltiplas fontes confiáveis confirmam)`;
}

export async function analyzeWithGrok(text: string): Promise<GrokAnalysisResult> {
  // Usa a Responses API com web_search habilitado — mesma abordagem do X/Twitter
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const response = await (client as any).responses.create({
    model: 'grok-3',
    input: [
      { role: 'system', content: buildSystemPrompt() },
      { role: 'user', content: buildAnalysisPrompt(text) },
    ],
    tools: [{ type: 'web_search' }],
    max_output_tokens: 4096,
  });

  // Extrai o texto da resposta (ignora tool calls intermediárias de busca)
  let content = '';
  for (const item of response.output ?? []) {
    if (item.type === 'message') {
      for (const block of item.content ?? []) {
        if (block.type === 'output_text') {
          content += block.text;
        }
      }
    }
  }

  // Fallback para o campo de conveniência
  if (!content && response.output_text) {
    content = response.output_text;
  }

  if (!content) throw new Error('Resposta vazia da API Grok');

  const jsonMatch = content.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error('JSON não encontrado na resposta da Grok');

  const result = JSON.parse(jsonMatch[0]) as GrokAnalysisResult;

  result.score = Math.max(0, Math.min(100, Number(result.score)));

  if (result.score <= 20) result.classification = 'FALSA';
  else if (result.score <= 60) result.classification = 'INCONCLUSIVA';
  else result.classification = 'VERDADEIRA';

  return result;
}

export async function extractTextFromUrl(url: string): Promise<string> {
  const response = await axios.get<string>(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      'Accept': 'text/html,application/xhtml+xml',
      'Accept-Language': 'pt-BR,pt;q=0.9',
    },
    timeout: 15000,
    maxContentLength: 5 * 1024 * 1024,
  });

  const html = response.data;

  const text = html
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, ' ')
    .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();

  if (text.length < 20) throw new Error('Conteúdo muito curto ou inacessível');

  return text.slice(0, 50000);
}
