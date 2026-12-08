import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  HelpCircle,
  Info,
  Languages,
  Lightbulb,
  MessageSquare,
  Sigma,
  Volume2,
} from 'lucide-react';
import type { ContentBlock, SubjectData, SubjectProgress } from '../types/curriculum';
import { ComparisonCards, MultiComparisonCards } from './ComparisonCards';
import { DiagramFrame } from './DiagramFrame';
import type { AssistantContext } from './GeminiAssistantDrawer';
import { QuizSection } from './QuizSection';
import { SmartTTSController } from './SmartTTSController';

interface SectionReaderViewProps {
  subject: SubjectData;
  progress: SubjectProgress;
  onMarkPageRead: (subjectId: string, pageId: string) => void;
  onSaveQuizScore: (subjectId: string, score: number, total: number) => void;
  onBackHome: () => void;
  onAskGemini: (context: AssistantContext) => void;
}

export const SectionReaderView: React.FC<SectionReaderViewProps> = ({
  subject,
  progress,
  onMarkPageRead,
  onSaveQuizScore,
  onBackHome,
  onAskGemini,
}) => {
  const [scrollPercent, setScrollPercent] = useState(0);
  const [activePageIndex, setActivePageIndex] = useState(0);
  const [ttsTriggerId, setTtsTriggerId] = useState<string | null>(null);
  const pageRefs = useRef<Array<HTMLElement | null>>([]);

  // Smooth vertical reading progress bar
  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        setScrollPercent(100);
        return;
      }
      const pct = Math.min(100, Math.max(0, Math.round((scrollTop / docHeight) * 100)));
      setScrollPercent(pct);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [subject.id]);

  // IntersectionObserver to detect active page card & mark as read
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idxStr = entry.target.getAttribute('data-page-index');
            if (idxStr !== null) {
              const idx = Number(idxStr);
              setActivePageIndex(idx);
              const page = subject.pages[idx];
              if (page) {
                onMarkPageRead(subject.id, page.id);
              }
            }
          }
        });
      },
      {
        rootMargin: '-22% 0px -55% 0px',
        threshold: 0.05,
      }
    );

    pageRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [subject.id, subject.pages, onMarkPageRead]);

  // Mark first page as read on initial open
  useEffect(() => {
    if (subject.pages[0]) {
      onMarkPageRead(subject.id, subject.pages[0].id);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [subject.id]);

  const activePage = subject.pages[activePageIndex] || subject.pages[0];

  const scrollToPage = (idx: number) => {
    const el = pageRefs.current[idx];
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const scrollToQuiz = () => {
    const el = document.getElementById('quiz-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const renderBlock = (block: ContentBlock, blockIdx: number) => {
    switch (block.type) {
      case 'text':
        return (
          <div key={blockIdx} className="space-y-2.5">
            {block.heading && (
              <h4 className="font-display text-base font-bold text-slate-900 dark:text-white">
                {block.heading}
              </h4>
            )}
            {block.paragraphs.map((p, i) => (
              <p
                key={i}
                className="text-[15.5px] leading-[1.85] text-slate-700 dark:text-slate-300"
              >
                {p}
              </p>
            ))}
          </div>
        );

      case 'callout': {
        const styles = {
          info: 'border-violet-200/90 bg-violet-50/70 text-slate-800 dark:border-violet-800/50 dark:bg-violet-950/30 dark:text-slate-200',
          tip: 'border-emerald-200/90 bg-emerald-50/70 text-slate-800 dark:border-emerald-800/50 dark:bg-emerald-950/30 dark:text-slate-200',
          warning:
            'border-rose-200/90 bg-rose-50/70 text-slate-800 dark:border-rose-900/50 dark:bg-rose-950/30 dark:text-slate-200',
        };
        const iconMap = {
          info: <Info className="h-4.5 w-4.5 text-[#6D28D9] dark:text-violet-300 shrink-0" />,
          tip: <Lightbulb className="h-4.5 w-4.5 text-[#059669] dark:text-emerald-400 shrink-0" />,
          warning: (
            <AlertTriangle className="h-4.5 w-4.5 text-[#881337] dark:text-rose-400 shrink-0" />
          ),
        };
        return (
          <div
            key={blockIdx}
            className={`my-4 rounded-2xl border p-4 ${styles[block.variant]}`}
          >
            <div className="flex items-center gap-2 font-display text-sm font-bold text-slate-900 dark:text-white">
              {iconMap[block.variant]}
              <span>{block.title}</span>
            </div>
            <p className="mt-1.5 text-[15px] leading-[1.8]">{block.content}</p>
          </div>
        );
      }

      case 'bullets':
        return (
          <div key={blockIdx} className="my-4 space-y-2.5">
            {block.heading && (
              <h4 className="font-display text-base font-bold text-slate-900 dark:text-white">
                {block.heading}
              </h4>
            )}
            <ul className="space-y-2.5">
              {block.items.map((item, i) => (
                <li
                  key={i}
                  className="flex items-start gap-2.5 text-[15px] leading-[1.8] text-slate-700 dark:text-slate-300"
                >
                  <span
                    className="mt-2.5 h-1.5 w-1.5 rounded-full bg-[#6D28D9] dark:bg-violet-400 shrink-0"
                    aria-hidden="true"
                  />
                  <div>
                    {item.label && (
                      <strong className="font-semibold text-slate-900 dark:text-white">
                        {item.label}:{' '}
                      </strong>
                    )}
                    <span>{item.text}</span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        );

      case 'key-value':
        return (
          <div key={blockIdx} className="my-5 space-y-3">
            {block.heading && (
              <h4 className="font-display text-base font-bold text-slate-900 dark:text-white">
                {block.heading}
              </h4>
            )}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {block.items.map((item) => (
                <div
                  key={item.key}
                  className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4 dark:border-violet-900/40 dark:bg-[#151220]"
                >
                  <div className="text-xs font-semibold text-[#6D28D9] dark:text-violet-300">
                    {item.key}
                  </div>
                  <div className="mt-1 font-display text-sm font-bold text-slate-900 dark:text-white">
                    {item.value}
                  </div>
                  {item.subtext && (
                    <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      {item.subtext}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        );

      case 'comparison':
        return <ComparisonCards key={blockIdx} block={block} />;

      case 'multi-comparison':
        return <MultiComparisonCards key={blockIdx} block={block} />;

      case 'bilingual':
        return (
          <div key={blockIdx} className="my-5 space-y-3">
            {(block.heading || block.headingAr) && (
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-violet-200/70 pb-2 dark:border-violet-900/50">
                <div className="flex items-center gap-2">
                  <Languages
                    className="h-4.5 w-4.5 text-[#6D28D9] dark:text-violet-300 shrink-0"
                    aria-hidden="true"
                  />
                  {block.heading && (
                    <h4
                      dir="ltr"
                      className="font-display text-sm font-bold text-slate-900 dark:text-white sm:text-base"
                    >
                      {block.heading}
                    </h4>
                  )}
                </div>
                {block.headingAr && (
                  <span className="text-xs font-semibold text-[#059669] dark:text-emerald-400">
                    {block.headingAr}
                  </span>
                )}
              </div>
            )}

            <div className="space-y-3">
              {block.entries.map((entry, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl border border-slate-200/85 bg-white/90 p-4 transition-colors dark:border-violet-900/50 dark:bg-[#191625]"
                >
                  {(entry.labelEn || entry.labelAr) && (
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                      {entry.labelEn && (
                        <span
                          dir="ltr"
                          className="font-bold text-[#6D28D9] dark:text-violet-300"
                        >
                          {entry.labelEn}
                        </span>
                      )}
                      {entry.labelAr && (
                        <span className="font-semibold text-[#881337] dark:text-rose-300">
                          {entry.labelAr}
                        </span>
                      )}
                    </div>
                  )}

                  {/* English sentence on top (LTR) */}
                  <p
                    dir="ltr"
                    className="text-left text-[15px] font-medium leading-relaxed text-slate-900 dark:text-slate-100"
                  >
                    {entry.en}
                  </p>

                  {/* Arabic translation directly underneath (RTL) */}
                  <p
                    dir="rtl"
                    className="mt-2 border-t border-slate-100 pt-2 text-right text-sm leading-relaxed text-[#059669] dark:border-violet-900/40 dark:text-emerald-300"
                  >
                    {entry.ar}
                  </p>
                </div>
              ))}
            </div>
          </div>
        );

      case 'formulas':
        return (
          <div key={blockIdx} className="my-5 space-y-3">
            {block.heading && (
              <div className="flex items-center gap-2">
                <Sigma
                  className="h-4.5 w-4.5 text-[#6D28D9] dark:text-violet-300 shrink-0"
                  aria-hidden="true"
                />
                <h4 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  {block.heading}
                </h4>
              </div>
            )}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {block.items.map((item, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl border border-violet-200/80 bg-gradient-to-b from-violet-50/60 to-white p-4 dark:border-violet-900/50 dark:from-violet-950/30 dark:to-[#191625]"
                >
                  <div className="text-xs font-bold text-[#6D28D9] dark:text-violet-300">
                    {item.title}
                  </div>
                  <div
                    dir="ltr"
                    className="mt-2 rounded-xl bg-white/95 px-3 py-2 text-center font-mono-num text-sm font-bold text-slate-900 ring-1 ring-violet-100 dark:bg-[#13111C] dark:text-emerald-300 dark:ring-violet-900/50"
                  >
                    {item.formula}
                  </div>
                  {item.note && (
                    <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      {item.note}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        );

      case 'diagram':
        return (
          <DiagramFrame
            key={blockIdx}
            diagramType={block.diagramType}
            title={block.title}
            caption={block.caption}
          />
        );

      default:
        return null;
    }
  };

  const readCount = progress.readPageIds.length;
  const totalPages = subject.pages.length;

  return (
    <div className="pb-28">
      {/* Top Reading Progress Bar (Fixed right below header or top of viewport) */}
      <div className="fixed top-0 left-0 right-0 z-50 h-1 bg-slate-200/60 dark:bg-violet-950/60">
        <div
          className="h-full bg-gradient-to-l from-[#6D28D9] via-[#881337] to-[#059669] transition-[width] duration-150"
          style={{ width: `${scrollPercent}%` }}
        />
      </div>

      <div className="mx-auto max-w-5xl px-4 pt-6 sm:px-6 lg:px-8">
        {/* Top Reader Action Bar (Non-sticky so mobile sticky height stays strictly <= 15%) */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 pb-5 dark:border-violet-950/60">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 transition-colors hover:border-[#6D28D9]/50 hover:text-[#6D28D9] dark:border-violet-900/70 dark:bg-[#191625] dark:text-slate-200 dark:hover:text-violet-300 cursor-pointer"
          >
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
            <span>العودة للمواد</span>
          </button>

          <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-mono-num font-semibold text-[#059669] dark:text-emerald-400">
              تقدم القراءة: {readCount} / {totalPages} صفحات
            </span>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() =>
                onAskGemini({
                  subjectTitle: subject.title,
                  pageTitle: `صفحة ${activePage.pageNumber}: ${activePage.title}`,
                  pageContent: activePage.speechText,
                })
              }
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-violet-200 bg-violet-50/90 px-3.5 py-1.5 text-xs font-bold text-[#6D28D9] transition-colors hover:bg-violet-100 dark:border-violet-800/70 dark:bg-violet-950/50 dark:text-violet-200 cursor-pointer"
            >
              <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
              <span>اسأل جمناي</span>
            </button>
            <button
              type="button"
              onClick={scrollToQuiz}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-gradient-to-l from-[#059669] to-[#10B981] px-3.5 py-1.5 text-xs font-bold text-white shadow-xs transition-opacity hover:opacity-95 cursor-pointer"
            >
              <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>اذهب للاختبار</span>
            </button>
          </div>
        </div>

        {/* Subject Intro Banner */}
        <div className="mt-6 rounded-3xl border border-violet-200/80 glass-surface p-6 shadow-xs dark:border-violet-900/60 sm:p-8">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
            <span className="font-semibold text-[#6D28D9] dark:text-violet-300">
              {subject.sectionsLabel}
            </span>
            <span aria-hidden="true">·</span>
            <span>{subject.englishTitle}</span>
            <span aria-hidden="true">·</span>
            <span>{totalPages} بطاقات قراءة</span>
          </div>

          <h1 className="mt-2 font-display text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
            {subject.title}
          </h1>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
            {subject.description}
          </p>

          {/* Quick Page Jump Tabs */}
          <div className="mt-5 flex flex-wrap items-center gap-2">
            {subject.pages.map((p, idx) => {
              const isRead = progress.readPageIds.includes(p.id);
              const isActive = activePageIndex === idx;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => scrollToPage(idx)}
                  className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#6D28D9] text-white shadow-xs'
                      : isRead
                      ? 'bg-emerald-50 text-[#059669] ring-1 ring-emerald-200 hover:bg-emerald-100 dark:bg-emerald-950/40 dark:text-emerald-300 dark:ring-emerald-800/60'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-[#221D35] dark:text-slate-300 dark:hover:bg-violet-950/60'
                  }`}
                >
                  {isRead && !isActive && <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />}
                  <span>صفحة {p.pageNumber}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Vertical Smooth Scroll PDF-Style Pages */}
        <div className="mt-8 space-y-8">
          {subject.pages.map((page, idx) => {
            const isRead = progress.readPageIds.includes(page.id);
            return (
              <article
                key={page.id}
                ref={(el) => {
                  pageRefs.current[idx] = el;
                }}
                data-page-index={idx}
                className="scroll-mt-20 rounded-3xl border border-slate-200/90 glass-surface p-5 shadow-xs dark:border-violet-900/50 sm:p-8"
              >
                {/* Page Card Header */}
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200/80 pb-4 dark:border-violet-900/50">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                      <span className="font-semibold text-[#6D28D9] dark:text-violet-300">
                        {page.chapterTitle}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-num">
                        صفحة {page.pageNumber} من {totalPages}
                      </span>
                      {isRead && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1 font-semibold text-[#059669] dark:text-emerald-400">
                            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                            مقروءة
                          </span>
                        </>
                      )}
                    </div>
                    <h2 className="mt-1.5 font-display text-xl font-extrabold text-slate-900 dark:text-white sm:text-2xl">
                      {page.title}
                    </h2>
                    {page.subtitle && (
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 sm:text-sm">
                        {page.subtitle}
                      </p>
                    )}
                  </div>

                  {/* Per-Card Small TTS & Gemini Buttons */}
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        onAskGemini({
                          subjectTitle: subject.title,
                          pageTitle: `صفحة ${page.pageNumber}: ${page.title}`,
                          pageContent: page.speechText,
                        })
                      }
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50/80 px-3 py-1.5 text-xs font-bold text-[#881337] transition-colors hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-200 dark:hover:bg-rose-900/60 whitespace-nowrap shrink-0 cursor-pointer"
                      title="اسأل جمناي عن محتوى هذه الصفحة"
                    >
                      <MessageSquare className="h-4 w-4" aria-hidden="true" />
                      <span>اسأل جمناي</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setActivePageIndex(idx);
                        setTtsTriggerId(`${page.id}-${Date.now()}`);
                      }}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-violet-200 bg-violet-50/80 px-3 py-1.5 text-xs font-bold text-[#6D28D9] transition-colors hover:bg-violet-100 dark:border-violet-800/70 dark:bg-violet-950/50 dark:text-violet-200 dark:hover:bg-violet-900/60 whitespace-nowrap shrink-0 cursor-pointer"
                      title="قراءة نص هذه الصفحة صوتياً"
                    >
                      <Volume2 className="h-4 w-4" aria-hidden="true" />
                      <span>استمع للصفحة</span>
                    </button>
                  </div>
                </div>

                {/* Page Body Blocks */}
                <div className="mt-5 space-y-4">
                  {page.blocks.map((block, bIdx) => renderBlock(block, bIdx))}
                </div>
              </article>
            );
          })}
        </div>

        {/* End of Subject Interactive Quiz */}
        <QuizSection
          subjectTitle={subject.title}
          questions={subject.quiz}
          onSaveScore={(score, total) => onSaveQuizScore(subject.id, score, total)}
        />

        {/* Quick bottom navigation back */}
        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-bold text-slate-700 transition-colors hover:border-[#6D28D9] hover:text-[#6D28D9] dark:border-violet-900/60 dark:bg-[#191625] dark:text-slate-200 cursor-pointer"
          >
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            <span>استعراض بقية المواد</span>
          </button>
        </div>
      </div>

      {/* Floating Smart Reader Controller */}
      {activePage && (
        <SmartTTSController
          activePageTitle={activePage.title}
          activePageNumber={activePage.pageNumber}
          activeSpeechText={activePage.speechText}
          externalTriggerId={ttsTriggerId}
          onClearExternalTrigger={() => setTtsTriggerId(null)}
        />
      )}
    </div>
  );
};
