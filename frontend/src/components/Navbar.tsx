'use client';

import Link from 'next/link';
import { ShieldCheck, Plus } from 'lucide-react';

export function Navbar() {
  return (
    <nav className="sticky top-0 z-50 border-b border-white/[0.06]" style={{ backgroundColor: 'rgba(8, 12, 20, 0.85)', backdropFilter: 'blur(12px)' }}>
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-14">
          <Link href="/analyze" className="flex items-center gap-2.5 group">
            <div className="w-7 h-7 rounded-md bg-blue-600 flex items-center justify-center">
              <ShieldCheck className="w-4 h-4 text-white" />
            </div>
            <span className="text-white font-semibold text-sm tracking-tight">FakeCheck AI</span>
          </Link>

          <Link
            href="/analyze"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium text-slate-300 border border-white/[0.08] hover:border-white/20 hover:text-white transition-colors duration-150"
            style={{ backgroundColor: 'rgba(255,255,255,0.04)' }}
          >
            <Plus className="w-3.5 h-3.5" />
            Nova Análise
          </Link>
        </div>
      </div>
    </nav>
  );
}
