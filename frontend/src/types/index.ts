export type Classification = 'VERDADEIRA' | 'FALSA' | 'INCONCLUSIVA';

export interface Source {
  id: string;
  sourceName: string;
  sourceUrl: string;
  credibility: 'alta' | 'média' | 'baixa';
  snippet?: string;
}

export interface AiReport {
  mainClaims: string[];
  favorableEvidence: string[];
  contraryEvidence: string[];
  aiOpinion: string;
  sensationalistLanguage: boolean;
  emotionalManipulation: boolean;
  disinformationSignals: string[];
}

export interface Analysis {
  id: string;
  originalText: string;
  sourceUrl?: string | null;
  score: number;
  classification: Classification;
  aiSummary: string;
  aiReport: AiReport;
  processingTime?: number;
  createdAt: string;
  sources: Source[];
}
