'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  CheckCircle2, XCircle, AlertCircle, ExternalLink, Clock,
  AlertTriangle, Brain, List, ThumbsUp, ThumbsDown, Globe,
  ArrowLeft, Loader2, Copy, Check, Plus,
} from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { ScoreGauge } from '@/components/ScoreGauge';
import { ClassificationBadge } from '@/components/ClassificationBadge';
import { Analysis } from '@/types';
import { formatDate, cn } from '@/lib/utils';

const CARD_STYLE = {
  backgroundColor: 'rgba(255,255,255,0.025)',
  border: '1px solid rgba(255,255,255,0.07)',
};

const CARD_CLASS = 'rounded-xl p-6';

function SectionHeader({ icon: Icon, label, color = 'text-slate-200' }: {
  icon: typeof List;
  label: string;
  color?: string;
}) {
  return (
    <h2 className={cn('flex items-center gap-2 text-sm font-semibold mb-4 uppercase tracking-wider', color)}>
      <Icon className="w-4 h-4 opacity-80" />
      {label}
    </h2>
  );
}

export default function ResultPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const stored = sessionStorage.getItem(`analysis_${id}`);
    if (!stored) {
      router.replace('/analyze');
      return;
    }
    setAnalysis(JSON.parse(stored) as Analysis);
    setLoading(false);
  }, [id, router]);

  function handleCopy() {
    if (!analysis) return;
    navigator.clipboard.writeText(
      `FakeCheck AI — Resultado\n\nScore: ${analysis.score}/100\nClassificação: ${analysis.classification}\n\nResumo: ${analysis.aiSummary}`
    );
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#080c14' }}>
        <Loader2 className="w-7 h-7 text-blue-400 animate-spin" />
      </div>
    );
  }

  if (!analysis) return null;

  const report = analysis.aiReport;

  const credibilityStyle: Record<string, { color: string; bg: string; border: string }> = {
    alta: { color: '#4ade80', bg: 'rgba(34,197,94,0.08)', border: 'rgba(34,197,94,0.2)' },
    média: { color: '#facc15', bg: 'rgba(234,179,8,0.08)', border: 'rgba(234,179,8,0.2)' },
    baixa: { color: '#f87171', bg: 'rgba(239,68,68,0.08)', border: 'rgba(239,68,68,0.2)' },
  };

  return (
    <div className="min-h-screen text-white" style={{ backgroundColor: '#080c14' }}>
      <Navbar />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-10 animate-fade-in">
        <div className="flex items-center justify-between mb-8">
          <Link
            href="/analyze"
            className="inline-flex items-center gap-1.5 text-slate-500 hover:text-slate-200 text-sm transition-colors duration-150"
          >
            <ArrowLeft className="w-4 h-4" />
            Voltar
          </Link>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium text-slate-400 hover:text-white transition-colors duration-150"
              style={{ backgroundColor: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}
            >
              {copied ? (
                <><Check className="w-3.5 h-3.5 text-green-400" /> Copiado</>
              ) : (
                <><Copy className="w-3.5 h-3.5" /> Copiar resultado</>
              )}
            </button>
            <Link
              href="/analyze"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold text-white transition-colors duration-150"
              style={{ backgroundColor: '#3b82f6' }}
            >
              <Plus className="w-3.5 h-3.5" />
              Nova análise
            </Link>
          </div>
        </div>

        <div
          className="rounded-xl p-8 mb-6"
          style={CARD_STYLE}
        >
          <div className="flex flex-col md:flex-row items-center md:items-start gap-10">
            <div className="flex-shrink-0">
              <ScoreGauge score={analysis.score} size={190} />
            </div>

            <div className="flex-1 min-w-0 text-center md:text-left">
              <div className="flex flex-wrap justify-center md:justify-start gap-2 mb-5">
                <ClassificationBadge classification={analysis.classification} size="lg" />

                {report.sensationalistLanguage && (
                  <span
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium"
                    style={{
                      backgroundColor: 'rgba(249,115,22,0.08)',
                      border: '1px solid rgba(249,115,22,0.2)',
                      color: '#fb923c',
                    }}
                  >
                    <AlertTriangle className="w-3.5 h-3.5" />
                    Linguagem sensacionalista
                  </span>
                )}

                {report.emotionalManipulation && (
                  <span
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium"
                    style={{
                      backgroundColor: 'rgba(168,85,247,0.08)',
                      border: '1px solid rgba(168,85,247,0.2)',
                      color: '#c084fc',
                    }}
                  >
                    <AlertCircle className="w-3.5 h-3.5" />
                    Manipulação emocional
                  </span>
                )}
              </div>

              <p className="text-slate-200 text-sm leading-relaxed mb-5">{analysis.aiSummary}</p>

              <div className="flex flex-col gap-1.5 text-xs text-slate-600">
                <div className="flex items-center gap-1.5 justify-center md:justify-start">
                  <Clock className="w-3.5 h-3.5" />
                  Analisado em {formatDate(analysis.createdAt)}
                  {analysis.processingTime && (
                    <span className="text-slate-700">
                      &nbsp;&bull;&nbsp;{(analysis.processingTime / 1000).toFixed(1)}s
                    </span>
                  )}
                </div>

                {analysis.sourceUrl && (
                  <a
                    href={analysis.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-blue-500 hover:text-blue-400 transition-colors justify-center md:justify-start"
                  >
                    <Globe className="w-3.5 h-3.5" />
                    <span className="truncate max-w-xs">{analysis.sourceUrl}</span>
                    <ExternalLink className="w-3 h-3 flex-shrink-0" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-4 mb-4">
          {report.mainClaims?.length > 0 && (
            <div className={CARD_CLASS} style={CARD_STYLE}>
              <SectionHeader icon={List} label="Alegações Identificadas" color="text-blue-400" />
              <ol className="space-y-2.5">
                {report.mainClaims.map((claim, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm text-slate-300 leading-relaxed">
                    <span
                      className="flex-shrink-0 w-5 h-5 rounded-full text-xs font-bold flex items-center justify-center mt-0.5"
                      style={{ backgroundColor: 'rgba(59,130,246,0.12)', color: '#60a5fa' }}
                    >
                      {i + 1}
                    </span>
                    {claim}
                  </li>
                ))}
              </ol>
            </div>
          )}

          {report.disinformationSignals?.length > 0 && (
            <div className={CARD_CLASS} style={CARD_STYLE}>
              <SectionHeader icon={AlertTriangle} label="Sinais de Desinformação" color="text-amber-400" />
              <ul className="space-y-2.5">
                {report.disinformationSignals.map((signal, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm text-slate-300 leading-relaxed">
                    <AlertCircle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                    {signal}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="grid md:grid-cols-2 gap-4 mb-4">
          {report.favorableEvidence?.length > 0 && (
            <div
              className={CARD_CLASS}
              style={{
                backgroundColor: 'rgba(34,197,94,0.04)',
                border: '1px solid rgba(34,197,94,0.12)',
              }}
            >
              <SectionHeader
                icon={ThumbsUp}
                label={`Evidências Favoráveis (${report.favorableEvidence.length})`}
                color="text-green-400"
              />
              <ul className="space-y-2.5">
                {report.favorableEvidence.map((ev, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm text-slate-300 leading-relaxed">
                    <CheckCircle2 className="w-4 h-4 text-green-400 flex-shrink-0 mt-0.5" />
                    {ev}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {report.contraryEvidence?.length > 0 && (
            <div
              className={CARD_CLASS}
              style={{
                backgroundColor: 'rgba(239,68,68,0.04)',
                border: '1px solid rgba(239,68,68,0.12)',
              }}
            >
              <SectionHeader
                icon={ThumbsDown}
                label={`Evidências Contrárias (${report.contraryEvidence.length})`}
                color="text-red-400"
              />
              <ul className="space-y-2.5">
                {report.contraryEvidence.map((ev, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm text-slate-300 leading-relaxed">
                    <XCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
                    {ev}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {report.aiOpinion && (
          <div
            className={cn(CARD_CLASS, 'mb-4')}
            style={{
              backgroundColor: 'rgba(59,130,246,0.04)',
              border: '1px solid rgba(59,130,246,0.12)',
            }}
          >
            <SectionHeader icon={Brain} label="Parecer da Inteligência Artificial" color="text-blue-300" />
            <div className="space-y-3">
              {report.aiOpinion.split('\n').filter(Boolean).map((para, i) => (
                <p key={i} className="text-slate-300 text-sm leading-relaxed">{para}</p>
              ))}
            </div>
          </div>
        )}

        {analysis.sources?.length > 0 && (
          <div className={cn(CARD_CLASS, 'mb-4')} style={CARD_STYLE}>
            <SectionHeader
              icon={Globe}
              label={`Fontes Consultadas (${analysis.sources.length})`}
              color="text-slate-300"
            />
            <div className="space-y-2">
              {analysis.sources.map(source => {
                const cred = credibilityStyle[source.credibility] || credibilityStyle.baixa;
                return (
                  <div
                    key={source.id}
                    className="flex items-start gap-3 p-3 rounded-lg"
                    style={{ backgroundColor: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 mb-1">
                        <a
                          href={source.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-400 hover:text-blue-300 text-sm font-medium truncate transition-colors"
                        >
                          {source.sourceName}
                        </a>
                        <ExternalLink className="w-3 h-3 text-slate-600 flex-shrink-0" />
                      </div>
                      {source.snippet && (
                        <p className="text-slate-500 text-xs leading-relaxed line-clamp-2">{source.snippet}</p>
                      )}
                    </div>
                    <span
                      className="px-2 py-0.5 rounded-full text-xs font-medium flex-shrink-0 border"
                      style={{
                        color: cred.color,
                        backgroundColor: cred.bg,
                        borderColor: cred.border,
                      }}
                    >
                      {source.credibility}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <details
          className="rounded-xl overflow-hidden"
          style={CARD_STYLE}
        >
          <summary
            className="px-6 py-4 cursor-pointer text-slate-500 hover:text-slate-300 text-xs font-medium uppercase tracking-wider transition-colors select-none"
          >
            Ver texto original analisado
          </summary>
          <div
            className="px-6 pb-6"
            style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}
          >
            <p className="text-slate-400 text-sm leading-relaxed whitespace-pre-wrap mt-4">{analysis.originalText}</p>
          </div>
        </details>

        <div className="h-16" />
      </main>
    </div>
  );
}
