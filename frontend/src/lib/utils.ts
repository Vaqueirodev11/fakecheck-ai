import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { Classification } from '@/types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getClassificationLabel(c: Classification): string {
  const map: Record<Classification, string> = {
    VERDADEIRA: 'Verdadeira',
    FALSA: 'Falsa',
    INCONCLUSIVA: 'Inconclusiva',
  };
  return map[c];
}

export function getScoreLabel(score: number): string {
  if (score <= 20) return 'Muito provavelmente falsa';
  if (score <= 40) return 'Baixa confiabilidade';
  if (score <= 60) return 'Inconclusiva';
  if (score <= 80) return 'Provavelmente verdadeira';
  return 'Alta confiabilidade';
}

export function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
