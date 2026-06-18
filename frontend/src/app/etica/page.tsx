import { Navbar } from '@/components/Navbar';
import { ShieldCheck, Eye, AlertTriangle, Scale, Lock, FileText } from 'lucide-react';

export default function EticaPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <Navbar />
      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-blue-600/20 border border-blue-500/30 mb-4">
            <Scale className="w-7 h-7 text-blue-400" />
          </div>
          <h1 className="text-3xl font-bold">Ética, Privacidade e LGPD</h1>
          <p className="text-slate-400 mt-2">Transparência sobre como o FakeCheck AI funciona e protege seus dados</p>
        </div>

        {[
          {
            icon: Brain,
            color: 'blue',
            title: 'Uso Responsável da IA',
            items: [
              'A IA é uma ferramenta auxiliar — não substitui verificações humanas especializadas.',
              'Os resultados são probabilísticos, não determinísticos. Sempre consulte fontes primárias.',
              'O sistema não possui viés político e analisa conteúdos de forma imparcial.',
              'Modelos de IA podem cometer erros. Use os resultados como ponto de partida, não como verdade absoluta.',
            ],
          },
          {
            icon: AlertTriangle,
            color: 'yellow',
            title: 'Limitações do Sistema',
            items: [
              'Conteúdos muito recentes podem ter menos fontes disponíveis para verificação.',
              'Sátira, humor e conteúdo ficcional podem ser mal interpretados pelo sistema.',
              'Contexto cultural regional pode afetar a análise de certas afirmações.',
              'O sistema não analisa áudio, vídeo ou imagens diretamente (somente texto extraído).',
            ],
          },
          {
            icon: Lock,
            color: 'green',
            title: 'Privacidade e Segurança',
            items: [
              'Senhas são criptografadas com bcrypt (salt rounds 12) — nunca armazenadas em texto puro.',
              'Tokens JWT com expiração de 7 dias — sem cookies, sem rastreamento de sessão.',
              'Comunicação via HTTPS com headers de segurança (Helmet.js).',
              'Rate limiting protege contra abuso e ataques de força bruta.',
            ],
          },
          {
            icon: FileText,
            color: 'purple',
            title: 'LGPD — Lei Geral de Proteção de Dados',
            items: [
              'Coletamos apenas dados necessários: nome, e-mail e textos submetidos para análise.',
              'Você pode excluir suas análises a qualquer momento pelo histórico.',
              'Seus dados não são compartilhados com terceiros para fins comerciais.',
              'A base legal do tratamento é o legítimo interesse (prestação do serviço solicitado).',
              'Para solicitar exclusão total da conta, entre em contato via e-mail.',
            ],
          },
          {
            icon: Eye,
            color: 'cyan',
            title: 'Transparência dos Resultados',
            items: [
              'O score de 0-100 é gerado por IA com base em evidências encontradas na internet.',
              'Todas as fontes consultadas são exibidas no relatório para verificação independente.',
              'O parecer da IA explica o raciocínio por trás da classificação final.',
              'Divergências e inconsistências são sempre apresentadas, mesmo em conteúdos verdadeiros.',
            ],
          },
        ].map(({ icon: Icon, color, title, items }) => (
          <div key={title} className={`bg-slate-900 border border-${color}-900/40 rounded-2xl p-6 mb-6`}>
            <h2 className={`flex items-center gap-2 text-base font-semibold text-${color}-400 mb-4`}>
              <Icon className="w-5 h-5" />
              {title}
            </h2>
            <ul className="space-y-2">
              {items.map((item, i) => (
                <li key={i} className="flex items-start gap-2.5 text-sm text-slate-300">
                  <ShieldCheck className={`w-4 h-4 text-${color}-500 flex-shrink-0 mt-0.5`} />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </main>
    </div>
  );
}

function Brain(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9.5 2A2.5 2.5 0 0 1 12 4.5v15a2.5 2.5 0 0 1-4.96-.44 2.5 2.5 0 0 1-2.96-3.08 3 3 0 0 1-.34-5.58 2.5 2.5 0 0 1 1.32-4.24 2.5 2.5 0 0 1 1.44-4.66Z" />
      <path d="M14.5 2A2.5 2.5 0 0 0 12 4.5v15a2.5 2.5 0 0 0 4.96-.44 2.5 2.5 0 0 0 2.96-3.08 3 3 0 0 0 .34-5.58 2.5 2.5 0 0 0-1.32-4.24 2.5 2.5 0 0 0-1.44-4.66Z" />
    </svg>
  );
}
