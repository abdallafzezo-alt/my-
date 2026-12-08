import { useCallback, useEffect, useState } from 'react';
import { subjectsData } from './data/subjectsData';
import {
  GeminiAssistantDrawer,
  type AssistantContext,
} from './components/GeminiAssistantDrawer';
import { Header } from './components/Header';
import { HomeView } from './components/HomeView';
import { OfflineIndicator } from './components/OfflineIndicator';
import { SectionReaderView } from './components/SectionReaderView';
import type { ProgressMap, SubjectData } from './types/curriculum';
import { exportCompleteProjectZip } from './utils/exportProject';

const THEME_STORAGE_KEY = 'sakashin-theme';
const PROGRESS_STORAGE_KEY = 'sakashin-progress-v1';

export default function App() {
  const subjects = subjectsData as SubjectData[];

  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved) return saved === 'dark';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  const [activeSubjectId, setActiveSubjectId] = useState<string | null>(null);
  const [progressMap, setProgressMap] = useState<ProgressMap>(() => {
    if (typeof window === 'undefined') return {};
    try {
      const raw = localStorage.getItem(PROGRESS_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as ProgressMap) : {};
    } catch {
      return {};
    }
  });

  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [isAssistantOpen, setIsAssistantOpen] = useState(false);
  const [assistantContext, setAssistantContext] = useState<AssistantContext | null>(null);

  // Sync dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
      localStorage.setItem(THEME_STORAGE_KEY, 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem(THEME_STORAGE_KEY, 'light');
    }
  }, [isDark]);

  // Persist progress
  useEffect(() => {
    try {
      localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progressMap));
    } catch {
      // Ignore storage quota errors
    }
  }, [progressMap]);

  const handleMarkPageRead = useCallback((subjectId: string, pageId: string) => {
    setProgressMap((prev) => {
      const current = prev[subjectId] || { readPageIds: [] };
      if (current.readPageIds.includes(pageId)) {
        if (current.lastPageId === pageId) return prev;
        return {
          ...prev,
          [subjectId]: { ...current, lastPageId: pageId },
        };
      }
      return {
        ...prev,
        [subjectId]: {
          ...current,
          readPageIds: [...current.readPageIds, pageId],
          lastPageId: pageId,
        },
      };
    });
  }, []);

  const handleSaveQuizScore = useCallback(
    (subjectId: string, score: number, total: number) => {
      setProgressMap((prev) => {
        const current = prev[subjectId] || { readPageIds: [] };
        const bestScore =
          current.bestQuizScore !== undefined
            ? Math.max(current.bestQuizScore, score)
            : score;
        return {
          ...prev,
          [subjectId]: {
            ...current,
            bestQuizScore: bestScore,
            bestQuizTotal: total,
          },
        };
      });
    },
    []
  );

  const handleSelectSubject = (subjectId: string, jumpToQuiz = false) => {
    setActiveSubjectId(subjectId);
    if (jumpToQuiz) {
      setTimeout(() => {
        const el = document.getElementById('quiz-section');
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 150);
    }
  };

  const handleNavigateSubjects = () => {
    setActiveSubjectId(null);
    setTimeout(() => {
      const el = document.getElementById('subjects-grid');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
  };

  const handleExportProject = async () => {
    if (isExporting) return;
    setIsExporting(true);
    setExportProgress(5);
    try {
      await exportCompleteProjectZip((pct) => setExportProgress(pct));
    } finally {
      setTimeout(() => {
        setIsExporting(false);
        setExportProgress(0);
      }, 600);
    }
  };

  const activeSubject = subjects.find((s) => s.id === activeSubjectId) || null;

  const handleOpenAssistant = (ctx?: AssistantContext) => {
    if (ctx) {
      setAssistantContext(ctx);
    } else if (activeSubject) {
      setAssistantContext({ subjectTitle: activeSubject.title });
    } else {
      setAssistantContext(null);
    }
    setIsAssistantOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#F9F8FC] text-slate-900 transition-colors dark:bg-[#13111C] dark:text-slate-100">
      <Header
        isDark={isDark}
        onToggleTheme={() => setIsDark((prev) => !prev)}
        activeSubjectId={activeSubjectId}
        onNavigateHome={() => {
          setActiveSubjectId(null);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onNavigateSubjects={handleNavigateSubjects}
        onExportProject={handleExportProject}
        onOpenAssistant={() => handleOpenAssistant()}
      />

      {activeSubject ? (
        <SectionReaderView
          subject={activeSubject}
          progress={progressMap[activeSubject.id] || { readPageIds: [] }}
          onMarkPageRead={handleMarkPageRead}
          onSaveQuizScore={handleSaveQuizScore}
          onBackHome={() => {
            setActiveSubjectId(null);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onAskGemini={(ctx) => handleOpenAssistant(ctx)}
        />
      ) : (
        <HomeView
          subjects={subjects}
          progressMap={progressMap}
          onSelectSubject={handleSelectSubject}
          onExportProject={handleExportProject}
          onOpenAssistant={() => handleOpenAssistant()}
          isExporting={isExporting}
          exportProgress={exportProgress}
        />
      )}

      <footer className="border-t border-slate-200/70 py-6 text-center text-xs text-slate-500 dark:border-violet-950/60 dark:text-slate-400">
        سكاشن التعاون الزراعي · المعهد العالي للتعاون الزراعي
      </footer>

      <GeminiAssistantDrawer
        isOpen={isAssistantOpen}
        onClose={() => setIsAssistantOpen(false)}
        context={assistantContext}
      />

      <OfflineIndicator />
    </div>
  );
}
