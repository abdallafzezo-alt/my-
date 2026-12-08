import React, { useState } from 'react';
import { Eye, EyeOff, Scale } from 'lucide-react';
import type { ComparisonBlock, MultiComparisonBlock } from '../types/curriculum';

interface ComparisonCardsProps {
  block: ComparisonBlock;
}

export const ComparisonCards: React.FC<ComparisonCardsProps> = ({ block }) => {
  const [studyMode, setStudyMode] = useState(false);
  const [revealedKeys, setRevealedKeys] = useState<Record<string, boolean>>({});

  const toggleReveal = (key: string) => {
    setRevealedKeys((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="my-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-slate-900 dark:text-slate-100">
          <Scale className="h-4.5 w-4.5 text-[#6D28D9] dark:text-violet-400 shrink-0" aria-hidden="true" />
          <h4 className="font-display text-base font-bold">{block.heading}</h4>
        </div>

        <button
          type="button"
          onClick={() => {
            setStudyMode((prev) => !prev);
            setRevealedKeys({});
          }}
          className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            studyMode
              ? 'border-[#059669]/40 bg-emerald-50 text-[#059669] dark:border-emerald-700/60 dark:bg-emerald-950/50 dark:text-emerald-300'
              : 'border-slate-200 bg-white/80 text-slate-600 hover:text-slate-900 dark:border-violet-900/60 dark:bg-[#1D192B] dark:text-slate-300'
          }`}
        >
          {studyMode ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
          <span>{studyMode ? 'إلغاء إخفاء الحفظ' : 'وضع الحفظ السريع'}</span>
        </button>
      </div>

      {/* Side-by-Side Modern Comparison Cards (Violet vs Burgundy) */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {/* Left / First Side - Royal Violet */}
        <div className="rounded-2xl border border-violet-200/90 bg-gradient-to-b from-violet-50/90 to-white p-4 shadow-xs dark:border-violet-800/50 dark:from-violet-950/40 dark:to-[#181524]">
          <div className="mb-3 flex items-center justify-between border-b border-violet-200/70 pb-2.5 dark:border-violet-800/50">
            <span className="font-display text-sm font-bold text-[#6D28D9] dark:text-violet-300">
              {block.leftTitle}
            </span>
            <span className="text-xs font-medium text-violet-700/70 dark:text-violet-400/80">
              الطرف الأول
            </span>
          </div>

          <div className="space-y-3">
            {block.rows.map((row, idx) => {
              const cellKey = `L-${idx}`;
              const isHidden = studyMode && !revealedKeys[cellKey];
              return (
                <div
                  key={cellKey}
                  className="rounded-xl bg-white/90 p-3 ring-1 ring-violet-100 dark:bg-[#1E1A2E]/90 dark:ring-violet-900/40"
                >
                  <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {row.aspect}
                  </div>
                  <button
                    type="button"
                    onClick={() => studyMode && toggleReveal(cellKey)}
                    className={`mt-1 w-full text-right text-sm leading-relaxed transition-all ${
                      isHidden
                        ? 'rounded-md bg-violet-100/80 px-2 py-1 text-transparent select-none hover:bg-violet-200/70 dark:bg-violet-900/50 cursor-pointer'
                        : 'text-slate-800 dark:text-slate-100'
                    }`}
                    title={isHidden ? 'اضغط لإظهار الإجابة' : undefined}
                  >
                    {isHidden ? 'اضغط لإظهار الإجابة للمراجعة' : row.leftValue}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right / Second Side - Deep Burgundy */}
        <div className="rounded-2xl border border-rose-200/90 bg-gradient-to-b from-rose-50/90 to-white p-4 shadow-xs dark:border-rose-900/50 dark:from-rose-950/35 dark:to-[#181524]">
          <div className="mb-3 flex items-center justify-between border-b border-rose-200/70 pb-2.5 dark:border-rose-900/50">
            <span className="font-display text-sm font-bold text-[#881337] dark:text-rose-300">
              {block.rightTitle}
            </span>
            <span className="text-xs font-medium text-rose-800/70 dark:text-rose-400/80">
              الطرف الثاني
            </span>
          </div>

          <div className="space-y-3">
            {block.rows.map((row, idx) => {
              const cellKey = `R-${idx}`;
              const isHidden = studyMode && !revealedKeys[cellKey];
              return (
                <div
                  key={cellKey}
                  className="rounded-xl bg-white/90 p-3 ring-1 ring-rose-100 dark:bg-[#221622]/90 dark:ring-rose-900/40"
                >
                  <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {row.aspect}
                  </div>
                  <button
                    type="button"
                    onClick={() => studyMode && toggleReveal(cellKey)}
                    className={`mt-1 w-full text-right text-sm leading-relaxed transition-all ${
                      isHidden
                        ? 'rounded-md bg-rose-100/80 px-2 py-1 text-transparent select-none hover:bg-rose-200/70 dark:bg-rose-900/50 cursor-pointer'
                        : 'text-slate-800 dark:text-slate-100'
                    }`}
                    title={isHidden ? 'اضغط لإظهار الإجابة' : undefined}
                  >
                    {isHidden ? 'اضغط لإظهار الإجابة للمراجعة' : row.rightValue}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

interface MultiComparisonCardsProps {
  block: MultiComparisonBlock;
}

export const MultiComparisonCards: React.FC<MultiComparisonCardsProps> = ({ block }) => {
  const toneStyles = {
    violet:
      'border-violet-200/90 bg-gradient-to-b from-violet-50/80 to-white dark:border-violet-800/50 dark:from-violet-950/35 dark:to-[#181524]',
    burgundy:
      'border-rose-200/90 bg-gradient-to-b from-rose-50/80 to-white dark:border-rose-900/50 dark:from-rose-950/35 dark:to-[#181524]',
    emerald:
      'border-emerald-200/90 bg-gradient-to-b from-emerald-50/80 to-white dark:border-emerald-800/50 dark:from-emerald-950/35 dark:to-[#181524]',
  };

  const titleStyles = {
    violet: 'text-[#6D28D9] dark:text-violet-300 border-violet-200/70 dark:border-violet-800/50',
    burgundy: 'text-[#881337] dark:text-rose-300 border-rose-200/70 dark:border-rose-900/50',
    emerald: 'text-[#059669] dark:text-emerald-300 border-emerald-200/70 dark:border-emerald-800/50',
  };

  return (
    <div className="my-5 space-y-4">
      <div className="flex items-center gap-2 text-slate-900 dark:text-slate-100">
        <Scale className="h-4.5 w-4.5 text-[#059669] dark:text-emerald-400 shrink-0" aria-hidden="true" />
        <h4 className="font-display text-base font-bold">{block.heading}</h4>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {block.columns.map((col, colIdx) => (
          <div
            key={col.label}
            className={`rounded-2xl border p-4 shadow-xs ${toneStyles[col.tone]}`}
          >
            <h5 className={`mb-3 border-b pb-2 font-display text-sm font-bold ${titleStyles[col.tone]}`}>
              {col.label}
            </h5>
            <div className="space-y-2.5">
              {block.rows.map((row) => (
                <div
                  key={`${col.label}-${row.aspect}`}
                  className="rounded-xl bg-white/85 p-2.5 ring-1 ring-slate-200/70 dark:bg-[#1B1828]/85 dark:ring-slate-800/70"
                >
                  <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {row.aspect}
                  </div>
                  <div className="mt-1 text-sm leading-relaxed text-slate-800 dark:text-slate-100">
                    {row.values[colIdx]}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
