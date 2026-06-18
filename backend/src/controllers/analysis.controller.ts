import { Request, Response } from 'express';
import { validationResult } from 'express-validator';
import xss from 'xss';
import { analyzeWithGrok, extractTextFromUrl } from '../services/grok.service';

export async function createAnalysis(req: Request, res: Response): Promise<void> {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ errors: errors.array() });
    return;
  }

  let { text, url } = req.body;

  try {
    let originalText = '';

    if (url) {
      url = xss(url.trim());
      try {
        originalText = await extractTextFromUrl(url);
      } catch {
        res.status(422).json({ error: 'Não foi possível extrair conteúdo da URL fornecida' });
        return;
      }
    } else if (text) {
      originalText = xss(text.trim());
    } else {
      res.status(400).json({ error: 'Forneça texto ou URL para análise' });
      return;
    }

    if (originalText.length < 20) {
      res.status(400).json({ error: 'Conteúdo muito curto para análise' });
      return;
    }

    if (originalText.length > 50000) {
      originalText = originalText.slice(0, 50000);
    }

    const start = Date.now();
    const result = await analyzeWithGrok(originalText);
    const processingTime = Date.now() - start;

    res.status(201).json({
      originalText,
      sourceUrl: url || null,
      score: result.score,
      classification: result.classification,
      aiSummary: result.summary,
      processingTime,
      aiReport: {
        mainClaims: result.mainClaims,
        favorableEvidence: result.favorableEvidence,
        contraryEvidence: result.contraryEvidence,
        aiOpinion: result.aiOpinion,
        sensationalistLanguage: result.sensationalistLanguage,
        emotionalManipulation: result.emotionalManipulation,
        disinformationSignals: result.disinformationSignals,
      },
      sources: result.sources.map((s, i) => ({
        id: String(i),
        sourceName: s.name,
        sourceUrl: s.url,
        credibility: s.credibility,
        snippet: s.snippet,
      })),
      createdAt: new Date().toISOString(),
    });
  } catch (err) {
    console.error('Analysis error:', err);
    res.status(500).json({ error: 'Erro ao processar análise. Tente novamente.' });
  }
}
