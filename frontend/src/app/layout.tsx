import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

export const metadata: Metadata = {
  title: 'FakeCheck AI — Verificador de Fatos com Inteligência Artificial',
  description:
    'Verifique a veracidade de notícias, mensagens e links com inteligência artificial. Pesquisa em tempo real, score de confiabilidade e relatório detalhado.',
  keywords: ['fake news', 'verificação de fatos', 'fact-checking', 'desinformação', 'IA'],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className={inter.variable} style={{ fontFamily: 'var(--font-inter), system-ui, sans-serif' }}>
        {children}
      </body>
    </html>
  );
}
