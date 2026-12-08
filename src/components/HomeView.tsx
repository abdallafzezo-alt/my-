import React from 'react';
import {
  ArrowLeft,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Coins,
  Cpu,
  Database,
  FileArchive,
  GraduationCap,
  HelpCircle,
  Languages,
  Leaf,
  Loader2,
  MessageSquare,
  Sprout,
  Tractor,
} from 'lucide-react';
import type { ProgressMap, SubjectData } from '../types/curriculum';

interface HomeViewProps {
  subjects: SubjectData[];
  progressMap: ProgressMap;
  onSelectSubject: (subjectId: string, jumpToQuiz?: boolean) => void;
  onExportProject: () => void;
  onOpenAssistant: () => void;
  isExporting: boolean;
  exportProgress: number;
}

export const HomeView: React.FC<HomeViewProps> = ({
  subjects,
  progressMap,
  onSelectSubject,
  onExportProject,
  onOpenAssistant,
  isExporting,
  exportProgress,
}) => {
  const totalPagesAll = subjects.reduce((acc, s) => acc + s.pages.length, 0);
  const totalReadAll = subjects.reduce((acc, s) => {
    const p = progressMap[s.id];
    return acc + (p ? p.readPageIds.length : 0);
  }, 0);
  const overallPercent =
    totalPagesAll > 0 ? Math.round((totalReadAll / totalPagesAll) * 100) : 0;

  const subjectIcon = (id: string) => {
    switch (id) {
      case 'databases':
        return <Database className="h-6 w-6 text-[#6D28D9] dark:text-violet-300" />;
      case 'fruit-production':
        return <Sprout className="h-6 w-6 text-[#059669] dark:text-emerald-300" />;
      case 'animal-production':
        return <Tractor className="h-6 w-6 text-[#881337] dark:text-rose-300" />;
      case 'crop-production':
        return <Leaf className="h-6 w-6 text-[#059669] dark:text-emerald-300" />;
      case 'technical-english':
        return <Languages className="h-6 w-6 text-[#6D28D9] dark:text-violet-300" />;
      case 'agri-economics':
        return <Coins className="h-6 w-6 text-[#059669] dark:text-emerald-300" />;
      case 'applied-statistics':
        return <BarChart3 className="h-6 w-6 text-[#881337] dark:text-rose-300" />;
      default:
        return <BookOpen className="h-6 w-6 text-[#6D28D9]" />;
    }
  };

  const iconContainerTone = (id: string) => {
    switch (id) {
      case 'databases':
      case 'technical-english':
        return 'bg-violet-100/90 dark:bg-violet-950/70';
      case 'fruit-production':
      case 'agri-economics':
        return 'bg-emerald-100/90 dark:bg-emerald-950/70';
      case 'animal-production':
      case 'applied-statistics':
        return 'bg-rose-100/90 dark:bg-rose-950/70';
      case 'crop-production':
        return 'bg-teal-100/90 dark:bg-teal-950/70';
      default:
        return 'bg-violet-100';
    }
  };

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Editorial Hero Section */}
      <section className="rounded-3xl border border-violet-200/80 glass-surface p-6 shadow-xs dark:border-violet-900/60 sm:p-10">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#6D28D9] dark:text-violet-300">
              <span>المعهد العالي للتعاون الزراعي</span>
              <span aria-hidden="true">·</span>
              <span>منصة دراسة وتدريب تفاعلية</span>
              <span aria-hidden="true">·</span>
              <span>PWA جاهزة للهاتف</span>
            </div>

            <h1 className="mt-3 font-display text-3xl font-extrabold leading-tight text-slate-900 dark:text-white sm:text-4xl lg:text-[42px]">
              دليل سكاشن التعاون الزراعي
            </h1>

            <p className="mt-3 max-w-2xl text-base leading-relaxed text-slate-600 dark:text-slate-300">
              محتوى المواد الدراسية مرتب كصفحات قراءة رأسية مريحة للعين، مع ترجمة عربية أسفل كل جملة في الإنجليزية، بطاقات مقارنة ذكية للحفظ، مخططات قابلة للتكبير، قارئ صوتي عربي، مساعد جمناي، واختبارات تفاعلية شاملة في نهاية كل مادة.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onSelectSubject(subjects[0].id)}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-gradient-to-l from-[#6D28D9] to-[#8B5CF6] px-6 py-2.5 text-sm font-bold text-white shadow-md shadow-violet-700/20 transition-transform hover:opacity-95 active:scale-[0.98] cursor-pointer"
              >
                <span>ابدأ المذاكرة الآن</span>
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onOpenAssistant}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-rose-200 bg-rose-50/90 px-5 py-2.5 text-sm font-bold text-[#881337] transition-colors hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-200 dark:hover:bg-rose-900/60 cursor-pointer"
              >
                <MessageSquare className="h-4 w-4" aria-hidden="true" />
                <span>اسأل المساعد الذكي (Gemini)</span>
              </button>

              <button
                type="button"
                onClick={onExportProject}
                disabled={isExporting}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/90 px-5 py-2.5 text-sm font-bold text-[#059669] transition-colors hover:bg-emerald-100 disabled:opacity-60 dark:border-emerald-800/70 dark:bg-emerald-950/50 dark:text-emerald-300 dark:hover:bg-emerald-900/60 cursor-pointer"
              >
                {isExporting ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <FileArchive className="h-4 w-4" aria-hidden="true" />
                )}
                <span>
                  {isExporting
                    ? `جاري تجهيز حزمة Codemagic (${exportProgress}%)`
                    : 'تصدير للبناء على Codemagic (ZIP)'}
                </span>
              </button>
            </div>
          </div>

          {/* Overall Progress Summary Card */}
          <div className="lg:col-span-4">
            <div className="rounded-2xl border border-slate-200/80 bg-white/90 p-5 dark:border-violet-900/50 dark:bg-[#191625]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  إجمالي الإنجاز الدراسي
                </span>
                <GraduationCap className="h-5 w-5 text-[#6D28D9] dark:text-violet-300" aria-hidden="true" />
              </div>

              <div className="mt-3 flex items-baseline justify-between">
                <span className="font-mono-num text-3xl font-extrabold text-slate-900 dark:text-white">
                  {overallPercent}%
                </span>
                <span className="font-mono-num text-xs font-medium text-slate-500 dark:text-slate-400">
                  {totalReadAll} / {totalPagesAll} صفحة مقروءة
                </span>
              </div>

              <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-[#241F35]">
                <div
                  className="h-full rounded-full bg-gradient-to-l from-[#6D28D9] via-[#881337] to-[#059669] transition-all duration-500"
                  style={{ width: `${overallPercent}%` }}
                />
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-3.5 text-xs dark:border-violet-950/60">
                <div>
                  <div className="text-slate-500 dark:text-slate-400">عدد المواد</div>
                  <div className="mt-0.5 font-mono-num text-base font-bold text-slate-900 dark:text-white">
                    {subjects.length} مواد
                  </div>
                </div>
                <div>
                  <div className="text-slate-500 dark:text-slate-400">بنك الأسئلة</div>
                  <div className="mt-0.5 font-mono-num text-base font-bold text-[#059669] dark:text-emerald-400">
                    {subjects.reduce((a, s) => a + s.quiz.length, 0)} سؤالاً
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Four Subjects Grid */}
      <section id="subjects-grid" className="mt-10" aria-labelledby="subjects-heading">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2
            id="subjects-heading"
            className="font-display text-2xl font-extrabold text-slate-900 dark:text-white"
          >
            المواد الدراسية ({subjects.length} مواد)
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            اختر المادة للبدء في القراءة الرأسية أو الانتقال للاختبار
          </span>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2">
          {subjects.map((subject) => {
            const subjProgress = progressMap[subject.id] || { readPageIds: [] };
            const readCount = subjProgress.readPageIds.length;
            const totalCount = subject.pages.length;
            const pct = Math.round((readCount / totalCount) * 100);
            const hasQuizScore =
              subjProgress.bestQuizScore !== undefined &&
              subjProgress.bestQuizTotal !== undefined;

            return (
              <article
                key={subject.id}
                className="flex flex-col justify-between rounded-3xl border border-slate-200/90 glass-surface p-6 shadow-xs transition-all hover:border-[#6D28D9]/45 hover:shadow-md dark:border-violet-900/50 dark:hover:border-violet-600/70"
              >
                <div>
                  {/* Card Top Row */}
                  <div className="flex items-start justify-between gap-4">
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-2xl shrink-0 ${iconContainerTone(
                        subject.id
                      )}`}
                    >
                      {subjectIcon(subject.id)}
                    </div>

                    <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                      <span>{subject.sectionsLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-num">{totalCount} صفحات</span>
                    </div>
                  </div>

                  {/* Subject Title & Description */}
                  <h3 className="mt-4 font-display text-xl font-extrabold text-slate-900 dark:text-white">
                    {subject.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {subject.description}
                  </p>

                  {/* Chapters summary as clean text */}
                  <ul className="mt-4 space-y-1 text-xs text-slate-500 dark:text-slate-400">
                    {subject.chapters.map((ch) => (
                      <li key={ch} className="truncate">
                        • {ch}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Progress & Actions */}
                <div className="mt-6 border-t border-slate-200/70 pt-4 dark:border-violet-900/40">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">
                      نسبة الإنجاز: <span className="font-mono-num">{pct}%</span>
                    </span>
                    {hasQuizScore ? (
                      <span className="inline-flex items-center gap-1 font-semibold text-[#059669] dark:text-emerald-400">
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        أفضل نتيجة: {subjProgress.bestQuizScore}/{subjProgress.bestQuizTotal}
                      </span>
                    ) : (
                      <span className="font-mono-num text-slate-400 dark:text-slate-500">
                        {readCount} / {totalCount} صفحات
                      </span>
                    )}
                  </div>

                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-[#221D35]">
                    <div
                      className="h-full rounded-full bg-gradient-to-l from-[#6D28D9] to-[#059669] transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>

                  <div className="mt-4 flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => onSelectSubject(subject.id, false)}
                      className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-l from-[#6D28D9] to-[#8B5CF6] px-4 py-2 text-sm font-bold text-white transition-opacity hover:opacity-95 cursor-pointer"
                    >
                      <BookOpen className="h-4 w-4" aria-hidden="true" />
                      <span>قراءة السكشن</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onSelectSubject(subject.id, true)}
                      className="min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50/90 px-4 py-2 text-sm font-bold text-[#881337] transition-colors hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-200 dark:hover:bg-rose-900/60 cursor-pointer"
                    >
                      <HelpCircle className="h-4 w-4" aria-hidden="true" />
                      <span>الاختبار</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Export Project Package & Codemagic / Capacitor APK Guide Section */}
      <section
        id="export-section"
        className="mt-10 rounded-3xl border border-emerald-200/80 glass-surface p-6 shadow-xs dark:border-emerald-900/50 sm:p-8"
      >
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#059669] dark:text-emerald-400">
              <Cpu className="h-4 w-4" aria-hidden="true" />
              <span>جاهز للبناء السحابي على Codemagic مع صوت نظام الأندرويد الأصلي</span>
            </div>
            <h2 className="mt-1.5 font-display text-xl font-extrabold text-slate-900 dark:text-white">
              تصدير حزمة المشروع للبناء على Codemagic (APK)
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              اضغط على زر التصدير لتنزيل الحزمة الكاملة متضمنةً ملف <code className="font-mono-num text-xs">codemagic.yaml</code>، وإعدادات <code className="font-mono-num text-xs">capacitor.config.json</code>، ومشغل صوت نظام الأندرويد الأصلي (<code className="font-mono-num text-xs">@capacitor-community/text-to-speech</code>) لبناء ملف الـ APK تلقائياً عبر Codemagic.
            </p>
          </div>

          <button
            type="button"
            onClick={onExportProject}
            disabled={isExporting}
            className="inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-xl bg-gradient-to-l from-[#059669] to-[#10B981] px-6 py-3 text-sm font-bold text-white shadow-md shadow-emerald-900/20 transition-transform hover:opacity-95 active:scale-[0.98] disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isExporting ? (
              <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
            ) : (
              <FileArchive className="h-5 w-5" aria-hidden="true" />
            )}
            <span>
              {isExporting
                ? `جاري ضغط الملفات ${exportProgress}%`
                : 'تنزيل حزمة Codemagic (.zip)'}
            </span>
          </button>
        </div>
      </section>
    </main>
  );
};
