import { Classification } from '@/types';
import { getClassificationLabel } from '@/lib/utils';
import { CheckCircle2, XCircle, HelpCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Props {
  classification: Classification;
  size?: 'sm' | 'md' | 'lg';
}

const icons: Record<Classification, typeof CheckCircle2> = {
  VERDADEIRA: CheckCircle2,
  FALSA: XCircle,
  INCONCLUSIVA: HelpCircle,
};

const colorMap: Record<Classification, { bg: string; text: string; border: string }> = {
  VERDADEIRA: {
    bg: 'rgba(34, 197, 94, 0.08)',
    text: '#4ade80',
    border: 'rgba(34, 197, 94, 0.25)',
  },
  FALSA: {
    bg: 'rgba(239, 68, 68, 0.08)',
    text: '#f87171',
    border: 'rgba(239, 68, 68, 0.25)',
  },
  INCONCLUSIVA: {
    bg: 'rgba(234, 179, 8, 0.08)',
    text: '#facc15',
    border: 'rgba(234, 179, 8, 0.25)',
  },
};

const sizeClasses = {
  sm: 'px-2.5 py-1 text-xs gap-1.5',
  md: 'px-3.5 py-1.5 text-sm gap-2',
  lg: 'px-5 py-2.5 text-base gap-2.5',
};

const iconSizes: Record<string, string> = {
  sm: 'w-3 h-3',
  md: 'w-4 h-4',
  lg: 'w-5 h-5',
};

export function ClassificationBadge({ classification, size = 'md' }: Props) {
  const Icon = icons[classification];
  const label = getClassificationLabel(classification);
  const colors = colorMap[classification];

  return (
    <span
      className={cn('inline-flex items-center font-semibold rounded-full border', sizeClasses[size])}
      style={{
        backgroundColor: colors.bg,
        color: colors.text,
        borderColor: colors.border,
      }}
    >
      <Icon className={iconSizes[size]} />
      {label}
    </span>
  );
}
