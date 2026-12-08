import React from 'react';
import { MessageSquare, Moon, Sun } from 'lucide-react';
import { PWAInstallButton } from './PWAInstallButton';

interface HeaderProps {
  isDark: boolean;
  onToggleTheme: () => void;
  activeSubjectId: string | null;
  onNavigateHome: () => void;
  onNavigateSubjects: () => void;
  onExportProject: () => void;
  onOpenAssistant: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  isDark,
  onToggleTheme,
  activeSubjectId,
  onNavigateHome,
  onNavigateSubjects,
  onExportProject,
  onOpenAssistant,
}) => {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 glass-surface dark:border-violet-950/60">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:gap-8 lg:px-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={onNavigateHome}
          className="font-display text-lg font-extrabold tracking-tight text-slate-900 transition-colors hover:text-[#6D28D9] dark:text-white dark:hover:text-violet-300 whitespace-nowrap shrink-0 cursor-pointer"
        >
          سكاشن التعاون الزراعي
        </button>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300"
          aria-label="التنقل الرئيسي"
        >
          <button
            type="button"
            onClick={onNavigateHome}
            className={`py-1 transition-colors hover:text-[#6D28D9] dark:hover:text-violet-300 whitespace-nowrap shrink-0 cursor-pointer ${
              activeSubjectId === null
                ? 'font-bold text-[#6D28D9] underline decoration-2 underline-offset-8 dark:text-violet-300'
                : ''
            }`}
          >
            الرئيسية
          </button>
          <button
            type="button"
            onClick={onNavigateSubjects}
            className="py-1 transition-colors hover:text-[#6D28D9] dark:hover:text-violet-300 whitespace-nowrap shrink-0 cursor-pointer"
          >
            المواد الدراسية
          </button>
          <button
            type="button"
            onClick={onOpenAssistant}
            className="py-1 transition-colors hover:text-[#6D28D9] dark:hover:text-violet-300 whitespace-nowrap shrink-0 cursor-pointer"
          >
            المساعد الذكي
          </button>
          <button
            type="button"
            onClick={onExportProject}
            className="py-1 transition-colors hover:text-[#059669] dark:hover:text-emerald-400 whitespace-nowrap shrink-0 cursor-pointer"
          >
            تصدير الحزمة
          </button>
        </nav>

        {/* Zone 3: Theme Toggle + Mobile Assistant / Install CTA */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenAssistant}
            className="md:hidden inline-flex h-10 items-center gap-1.5 rounded-xl bg-gradient-to-l from-[#6D28D9] to-[#881337] px-3 text-xs font-bold text-white shadow-xs whitespace-nowrap shrink-0 cursor-pointer"
            aria-label="فتح المساعد الذكي Gemini"
          >
            <MessageSquare className="h-4 w-4" aria-hidden="true" />
            <span>جمناي</span>
          </button>
          <PWAInstallButton />
          <button
            type="button"
            onClick={onToggleTheme}
            className="flex h-10 w-10 min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border border-slate-200/90 bg-white/80 text-slate-700 transition-colors hover:border-violet-300 hover:text-[#6D28D9] dark:border-violet-900/70 dark:bg-[#1E1A2E] dark:text-slate-200 dark:hover:border-violet-600 cursor-pointer"
            aria-label={isDark ? 'التبديل إلى الوضع النهاري' : 'التبديل إلى الوضع الليلي'}
            title={isDark ? 'الوضع النهاري' : 'الوضع الليلي'}
          >
            {isDark ? <Sun className="h-4.5 w-4.5" /> : <Moon className="h-4.5 w-4.5" />}
          </button>
        </div>
      </div>
    </header>
  );
};
