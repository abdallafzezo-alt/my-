import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { Award, CheckCircle2, HelpCircle, RotateCcw, XCircle } from 'lucide-react';
import type { QuizQuestion } from '../types/curriculum';
import {
  playCompletionFanfare,
  playErrorSound,
  playSuccessSound,
} from '../utils/soundEffects';

interface QuizSectionProps {
  subjectTitle: string;
  questions: QuizQuestion[];
  onSaveScore: (score: number, total: number) => void;
}

export const QuizSection: React.FC<QuizSectionProps> = ({
  subjectTitle,
  questions,
  onSaveScore,
}) => {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [shakingQuestionId, setShakingQuestionId] = useState<string | null>(null);
  const [isFinished, setIsFinished] = useState(false);

  const answeredCount = Object.keys(answers).length;
  const correctCount = questions.reduce((acc, q) => {
    return answers[q.id] === q.correctIndex ? acc + 1 : acc;
  }, 0);

  const triggerConfetti = () => {
    confetti({
      particleCount: 55,
      spread: 65,
      origin: { y: 0.72 },
      colors: ['#6D28D9', '#10B981', '#881337', '#F59E0B'],
    });
  };

  const handleSelectOption = (question: QuizQuestion, optionIndex: number) => {
    if (answers[question.id] !== undefined) return; // Already answered

    const nextAnswers = { ...answers, [question.id]: optionIndex };
    setAnswers(nextAnswers);

    const isCorrect = optionIndex === question.correctIndex;
    if (isCorrect) {
      playSuccessSound();
      triggerConfetti();
    } else {
      playErrorSound();
      setShakingQuestionId(question.id);
      setTimeout(() => setShakingQuestionId(null), 480);
    }

    // Check if all questions answered
    if (Object.keys(nextAnswers).length === questions.length) {
      const finalCorrect = questions.reduce(
        (acc, q) => (nextAnswers[q.id] === q.correctIndex ? acc + 1 : acc),
        0
      );
      onSaveScore(finalCorrect, questions.length);
      setTimeout(() => {
        setIsFinished(true);
        if (finalCorrect / questions.length >= 0.7) {
          playCompletionFanfare();
          confetti({
            particleCount: 110,
            spread: 85,
            origin: { y: 0.6 },
            colors: ['#059669', '#10B981', '#6D28D9', '#FBBF24'],
          });
        }
      }, 650);
    }
  };

  const handleResetQuiz = () => {
    setAnswers({});
    setShakingQuestionId(null);
    setIsFinished(false);
  };

  const percentage = Math.round((correctCount / questions.length) * 100);

  return (
    <section
      id="quiz-section"
      className="mt-10 rounded-3xl border border-violet-200/80 glass-surface p-6 shadow-sm dark:border-violet-900/60 sm:p-8"
      aria-labelledby="quiz-heading"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200/80 pb-5 dark:border-violet-900/50">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-[#059669] dark:text-emerald-400">
            <HelpCircle className="h-4 w-4" aria-hidden="true" />
            <span>اختبر معلوماتك · {subjectTitle}</span>
          </div>
          <h2
            id="quiz-heading"
            className="mt-1 font-display text-2xl font-extrabold text-slate-900 dark:text-white"
          >
            الاختبار التفاعلي الشامل
          </h2>
        </div>

        <div className="flex items-center gap-3">
          <span className="font-mono-num text-sm font-semibold text-slate-600 dark:text-slate-300">
            {answeredCount} / {questions.length} سؤال
          </span>
          {answeredCount > 0 && (
            <button
              type="button"
              onClick={handleResetQuiz}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-violet-800 dark:bg-[#1E1A2E] dark:text-slate-200 dark:hover:bg-violet-950/60 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>إعادة الاختبار</span>
            </button>
          )}
        </div>
      </div>

      {/* Final Score Card */}
      {isFinished && (
        <div className="mt-6 rounded-2xl border border-emerald-200 bg-gradient-to-l from-emerald-50/90 via-white to-violet-50/80 p-6 dark:border-emerald-800/60 dark:from-emerald-950/40 dark:via-[#191625] dark:to-violet-950/40">
          <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#059669] to-[#10B981] text-white shadow-md">
                <Award className="h-8 w-8" aria-hidden="true" />
              </div>
              <div>
                <h3 className="font-display text-xl font-extrabold text-slate-900 dark:text-white">
                  {percentage >= 80
                    ? 'ممتاز! إتقان رائع للمادة'
                    : percentage >= 60
                    ? 'أحسنت! نتيجة جيدة جداً'
                    : 'تحتاج لمراجعة بعض النقاط'}
                </h3>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                  أجبت بشكل صحيح على{' '}
                  <strong className="font-mono-num text-[#059669] dark:text-emerald-400">
                    {correctCount}
                  </strong>{' '}
                  من أصل{' '}
                  <strong className="font-mono-num">{questions.length}</strong> سؤال ({percentage}%).
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleResetQuiz}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-gradient-to-l from-[#6D28D9] to-[#8B5CF6] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition-transform hover:opacity-95 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>إعادة المحاولة</span>
            </button>
          </div>
        </div>
      )}

      {/* Questions List */}
      <div className="mt-6 space-y-5">
        {questions.map((q, qIdx) => {
          const selectedIdx = answers[q.id];
          const isAnswered = selectedIdx !== undefined;
          const isShaking = shakingQuestionId === q.id;

          return (
            <article
              key={q.id}
              className={`rounded-2xl border border-slate-200/90 bg-white/90 p-5 transition-all dark:border-violet-900/50 dark:bg-[#191625]/95 ${
                isShaking ? 'animate-shake border-[#BE123C] dark:border-[#BE123C]' : ''
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="font-semibold text-[#6D28D9] dark:text-violet-300">
                  سؤال <span className="font-mono-num">{qIdx + 1}</span>
                </span>
                <span>{q.type === 'tf' ? 'صح أم خطأ' : 'اختيار من متعدد'}</span>
              </div>

              <h3 className="mt-2 font-display text-base font-bold leading-relaxed text-slate-900 dark:text-white sm:text-lg">
                {q.question}
              </h3>

              <div
                className={`mt-4 grid gap-2.5 ${
                  q.type === 'tf' ? 'grid-cols-2' : 'grid-cols-1 sm:grid-cols-2'
                }`}
              >
                {q.options.map((opt, optIdx) => {
                  const isThisSelected = selectedIdx === optIdx;
                  const isThisCorrect = optIdx === q.correctIndex;

                  let stateClass =
                    'border-slate-200 bg-slate-50/70 text-slate-800 hover:border-[#6D28D9]/60 hover:bg-violet-50/60 dark:border-slate-800 dark:bg-[#221D35]/70 dark:text-slate-100 dark:hover:border-violet-500';

                  if (isAnswered) {
                    if (isThisCorrect) {
                      stateClass =
                        'border-[#10B981] bg-[#D1FAE5] text-emerald-950 font-bold dark:border-emerald-500 dark:bg-emerald-950/60 dark:text-emerald-100';
                    } else if (isThisSelected && !isThisCorrect) {
                      stateClass =
                        'border-[#BE123C] bg-[#FFE4E6] text-[#881337] font-bold dark:border-rose-500 dark:bg-rose-950/60 dark:text-rose-100';
                    } else {
                      stateClass =
                        'border-slate-200/70 bg-slate-50/40 text-slate-400 dark:border-slate-800/60 dark:bg-[#191625]/40 dark:text-slate-500';
                    }
                  }

                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={isAnswered}
                      onClick={() => handleSelectOption(q, optIdx)}
                      className={`flex min-h-[46px] items-center justify-between gap-2 rounded-xl border px-4 py-2.5 text-right text-sm transition-all ${stateClass} ${
                        !isAnswered ? 'cursor-pointer active:scale-[0.99]' : 'cursor-default'
                      }`}
                    >
                      <span className="leading-snug">{opt}</span>
                      {isAnswered && isThisCorrect && (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-[#059669] dark:text-emerald-300 shrink-0">
                          <CheckCircle2 className="h-4.5 w-4.5" aria-hidden="true" />
                          <span>صحيح</span>
                        </span>
                      )}
                      {isAnswered && isThisSelected && !isThisCorrect && (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-[#BE123C] dark:text-rose-300 shrink-0">
                          <XCircle className="h-4.5 w-4.5" aria-hidden="true" />
                          <span>خطأ</span>
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {isAnswered && (
                <div className="mt-3.5 rounded-xl border border-slate-200/70 bg-slate-50/90 px-4 py-2.5 text-xs leading-relaxed text-slate-700 dark:border-violet-900/40 dark:bg-[#141120] dark:text-slate-300">
                  <strong className="text-[#6D28D9] dark:text-violet-300">التوضيح: </strong>
                  {q.explanation}
                </div>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
};
