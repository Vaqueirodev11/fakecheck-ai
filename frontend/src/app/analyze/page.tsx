'use client';

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Search, Link2, FileText, Loader2, AlertTriangle, ShieldCheck } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { api } from '@/services/api';
import { Analysis } from '@/types';
import { cn } from '@/lib/utils';

type InputMode = 'text' | 'url';

export default function AnalyzePage() {
  const router = useRouter();
  const [mode, setMode] = useState<InputMode>('text');
  const [text, setText] = useState('');
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const charCount = text.length;
  const isTextValid = mode === 'text' ? charCount >= 20 : url.trim().length > 0;

  async function handleAnalyze() {
    if (!isTextValid) return;
    setError('');
    setLoading(true);

    try {
      const payload = mode === 'text' ? { text } : { url };
      const result = await api.analysis.create(payload) as Analysis;
      const id = Date.now().toString();
      sessionStorage.setItem(`analysis_${id}`, JSON.stringify({ ...result, id }));
      router.push(`/result/${id}`);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erro ao processar análise');
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen text-white" style={{ backgroundColor: '#080c14' }}>
      <Navbar />

      <main className="max-w-2xl mx-auto px-4 sm:px-6 py-16">
        <div className="text-center mb-12">
          <div
            className="inline-flex items-center justify-center w-12 h-12 rounded-xl mb-6"
            style={{
              backgroundColor: 'rgba(59, 130, 246, 0.1)',
              border: '1px solid rgba(59, 130, 246, 0.2)',
            }}
          >
            <ShieldCheck className="w-6 h-6 text-blue-400" />
          </div>
          <h1 className="text-3xl font-bold text-white tracking-tight mb-3">
            Verificador de Fatos
          </h1>
          <p className="text-slate-400 text-base leading-relaxed max-w-sm mx-auto">
            Cole um texto ou URL. A IA pesquisa fontes em tempo real e retorna um relatório detalhado de veracidade.
          </p>
        </div>

        <div
          className="rounded-xl overflow-hidden"
          style={{ border: '1px solid rgba(255,255,255,0.07)', backgroundColor: 'rgba(255,255,255,0.02)' }}
        >
          <div
            className="flex"
            style={{ borderBottom: '1px solid rgba(255,255,255,0.07)' }}
          >
            {([
              { key: 'text' as const, label: 'Texto', icon: FileText },
              { key: 'url' as const, label: 'URL', icon: Link2 },
            ] as { key: InputMode; label: string; icon: typeof FileText }[]).map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                onClick={() => { setMode(key); setError(''); }}
                className={cn(
                  'flex items-center gap-2 px-5 py-3 text-sm font-medium transition-colors duration-150 relative',
                  mode === key ? 'text-white' : 'text-slate-500 hover:text-slate-300'
                )}
              >
                <Icon className="w-4 h-4" />
                {label}
                {mode === key && (
                  <span
                    className="absolute bottom-0 left-0 right-0 h-px bg-blue-500"
                  />
                )}
              </button>
            ))}
          </div>

          {mode === 'text' ? (
            <>
              <textarea
                ref={textareaRef}
                value={text}
                onChange={e => setText(e.target.value)}
                placeholder="Cole aqui o texto, notícia ou conteúdo que deseja verificar..."
                rows={10}
                maxLength={50000}
                className="w-full bg-transparent px-5 py-5 text-slate-200 placeholder-slate-600 resize-none focus:outline-none text-sm leading-relaxed"
              />
              <div
                className="flex items-center justify-between px-5 py-3"
                style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}
              >
                <span className={cn('text-xs tabular-nums', charCount >= 20 ? 'text-slate-600' : 'text-amber-500')}>
                  {charCount < 20
                    ? `Mínimo 20 caracteres — faltam ${20 - charCount}`
                    : `${charCount.toLocaleString('pt-BR')} caracteres`}
                </span>
                <span className="text-xs text-slate-700">máx. 50.000</span>
              </div>
            </>
          ) : (
            <div className="px-5 py-5 flex items-center gap-3">
              <Link2 className="w-4 h-4 text-slate-500 flex-shrink-0" />
              <input
                type="url"
                value={url}
                onChange={e => setUrl(e.target.value)}
                placeholder="https://exemplo.com/noticia"
                className="flex-1 bg-transparent text-slate-200 placeholder-slate-600 focus:outline-none text-sm"
              />
            </div>
          )}
        </div>

        {error && (
          <div
            className="mt-3 px-4 py-3 rounded-lg flex items-start gap-2.5 text-sm text-red-300"
            style={{
              backgroundColor: 'rgba(239, 68, 68, 0.08)',
              border: '1px solid rgba(239, 68, 68, 0.2)',
            }}
          >
            <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0 text-red-400" />
            {error}
          </div>
        )}

        <button
          onClick={handleAnalyze}
          disabled={!isTextValid || loading}
          className="mt-4 w-full py-3.5 rounded-lg text-sm font-semibold text-white flex items-center justify-center gap-2.5 transition-all duration-150 disabled:opacity-40 disabled:cursor-not-allowed"
          style={{
            backgroundColor: loading ? '#2563eb' : '#3b82f6',
            boxShadow: isTextValid && !loading ? '0 0 24px rgba(59, 130, 246, 0.25)' : 'none',
          }}
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Analisando com Grok AI...
            </>
          ) : (
            <>
              <Search className="w-4 h-4" />
              Verificar com IA
            </>
          )}
        </button>

        {loading && (
          <div
            className="mt-4 px-5 py-4 rounded-lg"
            style={{
              backgroundColor: 'rgba(59, 130, 246, 0.05)',
              border: '1px solid rgba(59, 130, 246, 0.15)',
            }}
          >
            <div className="flex items-center gap-2.5 mb-3">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
              <p className="text-blue-300 text-sm font-medium">Processando análise</p>
            </div>
            <ol className="space-y-1 text-xs text-slate-500 pl-4 list-decimal">
              <li>Identificando alegações principais</li>
              <li>Pesquisando fontes na internet em tempo real</li>
              <li>Comparando evidências favoráveis e contrárias</li>
              <li>Calculando índice de confiabilidade</li>
              <li>Gerando relatório detalhado</li>
            </ol>
          </div>
        )}

        {!loading && (
          <div className="mt-10 grid grid-cols-3 gap-3">
            {[
              { icon: Search, title: 'Pesquisa Real', desc: 'Fontes verificadas da internet' },
              { icon: ShieldCheck, title: 'Score 0–100', desc: 'Índice de confiabilidade' },
              { icon: FileText, title: 'Relatório Completo', desc: 'Evidências e parecer da IA' },
            ].map(({ icon: Icon, title, desc }) => (
              <div
                key={title}
                className="rounded-lg p-4"
                style={{
                  backgroundColor: 'rgba(255,255,255,0.02)',
                  border: '1px solid rgba(255,255,255,0.06)',
                }}
              >
                <Icon className="w-4 h-4 text-slate-500 mb-2.5" />
                <p className="text-white text-xs font-semibold leading-snug">{title}</p>
                <p className="text-slate-600 text-xs mt-0.5 leading-snug">{desc}</p>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
