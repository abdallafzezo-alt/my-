import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  BookOpenCheck,
  Check,
  Copy,
  Loader2,
  MessageSquare,
  RotateCcw,
  Send,
  X,
} from 'lucide-react';

export interface AssistantContext {
  subjectTitle: string;
  pageTitle?: string;
  pageContent?: string;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
}

interface GeminiAssistantDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  context: AssistantContext | null;
}

/**
 * Safely renders simple markdown (**bold** and bullet lines) using pure React nodes
 */
function renderFormattedText(text: string): React.ReactNode {
  const lines = text.split('\n');

  const renderInlineBold = (line: string, lineKey: number) => {
    const parts = line.split(/(\*\*[^*]+\*\*)/g);
    return parts.map((part, idx) => {
      if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
        return (
          <strong key={`${lineKey}-${idx}`} className="font-bold text-slate-900 dark:text-white">
            {part.slice(2, -2)}
          </strong>
        );
      }
      return <React.Fragment key={`${lineKey}-${idx}`}>{part}</React.Fragment>;
    });
  };

  return (
    <div className="space-y-1.5">
      {lines.map((rawLine, idx) => {
        const line = rawLine.trim();
        if (!line) return <div key={idx} className="h-1" />;

        if (line.startsWith('- ') || line.startsWith('* ') || line.startsWith('• ')) {
          return (
            <div key={idx} className="flex items-start gap-2">
              <span
                className="mt-2 h-1.5 w-1.5 rounded-full bg-[#6D28D9] dark:bg-violet-400 shrink-0"
                aria-hidden="true"
              />
              <span className="flex-1">{renderInlineBold(line.slice(2), idx)}</span>
            </div>
          );
        }

        return <p key={idx}>{renderInlineBold(line, idx)}</p>;
      })}
    </div>
  );
}

export const GeminiAssistantDrawer: React.FC<GeminiAssistantDrawerProps> = ({
  isOpen,
  onClose,
  context,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 120);
    }
  }, [isOpen]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isStreaming]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const quickPrompts = context?.pageTitle
    ? [
        'لخّص لي هذه الصفحة في نقاط واضحة',
        'اشرح المفاهيم الصعبة هنا بمثال مبسط',
        'اختبرني بسؤال سريع من هذه الصفحة',
        'ما أهم نقاط الامتحان المتوقعة هنا؟',
      ]
    : [
        'ما الفرق بين نظام الملفات وقواعد البيانات؟',
        'اشرح لي مراحل نمو ثمرة البلح الخمس باختصار',
        'قارن بين الجاموس البحيري والمنوفي والصعيدي',
        'ما الفرق بين ساق القمح وساق الأرز؟',
      ];

  const sendMessage = async (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed || isStreaming) return;

    setErrorMsg(null);
    const userMessage: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };
    const modelPlaceholderId = `m-${Date.now() + 1}`;

    const historyForApi = [...messages, userMessage].map((m) => ({
      role: m.role,
      text: m.text,
    }));

    setMessages((prev) => [
      ...prev,
      userMessage,
      { id: modelPlaceholderId, role: 'model', text: '' },
    ]);
    setInput('');
    setIsStreaming(true);

    try {
      const apiBase = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');
      const response = await fetch(`${apiBase}/api/gemini/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: historyForApi,
          subjectTitle: context?.subjectTitle,
          pageTitle: context?.pageTitle,
          pageContent: context?.pageContent,
        }),
      });

      if (!response.ok) {
        let serverError = 'تعذر الاتصال بخدمة المساعد الذكي.';
        try {
          const errJson = (await response.json()) as { error?: string };
          if (errJson?.error) serverError = errJson.error;
        } catch {
          // Use default error text
        }
        throw new Error(serverError);
      }

      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error('لم يتم استلام تدفق البيانات من الخادم.');
      }

      const decoder = new TextDecoder('utf-8');
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split('\n\n');
        buffer = events.pop() || '';

        for (const ev of events) {
          const line = ev.trim();
          if (!line.startsWith('data:')) continue;
          const jsonText = line.slice(5).trim();
          if (!jsonText) continue;

          const parsed = JSON.parse(jsonText) as {
            text?: string;
            error?: string;
            done?: boolean;
          };

          if (parsed.error) {
            throw new Error(parsed.error);
          }

          if (parsed.text) {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === modelPlaceholderId ? { ...m, text: m.text + parsed.text } : m
              )
            );
          }
        }
      }
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'حدث خطأ أثناء الاتصال بالمساعد الذكي.';
      setErrorMsg(msg);
      setMessages((prev) =>
        prev.filter((m) => !(m.id === modelPlaceholderId && m.text.trim() === ''))
      );
    } finally {
      setIsStreaming(false);
    }
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="gemini-drawer-title"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-lg flex-col border-r border-violet-200/80 bg-[#F9F8FC] shadow-2xl dark:border-violet-900/60 dark:bg-[#13111C]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between gap-3 border-b border-slate-200/80 bg-white/90 px-5 py-4 dark:border-violet-900/60 dark:bg-[#191625]">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#6D28D9] to-[#881337] text-white shrink-0">
              <MessageSquare className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2
                id="gemini-drawer-title"
                className="font-display text-base font-extrabold text-slate-900 truncate dark:text-white"
              >
                المساعد الدراسي الذكي (Gemini)
              </h2>
              <p className="text-xs text-slate-500 truncate dark:text-slate-400">
                {context?.subjectTitle
                  ? `${context.subjectTitle}${context.pageTitle ? ` · ${context.pageTitle}` : ''}`
                  : 'اسأل في أي مادة من سكاشن التعاون الزراعي'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {messages.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setMessages([]);
                  setErrorMsg(null);
                }}
                disabled={isStreaming}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800 disabled:opacity-50 dark:text-slate-400 dark:hover:bg-violet-950/60 dark:hover:text-white cursor-pointer"
                title="بدء محادثة جديدة"
                aria-label="بدء محادثة جديدة"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-violet-950/60 dark:hover:text-white cursor-pointer"
              aria-label="إغلاق المساعد"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Context Strip */}
        {context?.pageTitle && (
          <div className="flex items-center gap-2 border-b border-emerald-200/70 bg-emerald-50/70 px-5 py-2 text-xs text-[#059669] dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-300">
            <BookOpenCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="truncate">
              مربوط حالياً بـ: <strong>{context.pageTitle}</strong>
            </span>
          </div>
        )}

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {messages.length === 0 ? (
            <div className="space-y-5 py-4">
              <div className="rounded-2xl border border-violet-200/80 bg-white/90 p-5 dark:border-violet-900/50 dark:bg-[#191625]">
                <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                  مرحباً بك! كيف أساعدك في المذاكرة اليوم؟
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  يمكنك سؤالي عن أي مصطلح، أو طلب تلخيص الصفحة الحالية، أو تجربة سؤال تدريبي سريع قبل الامتحان.
                </p>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  اقتراحات سريعة:
                </div>
                <div className="grid grid-cols-1 gap-2">
                  {quickPrompts.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => sendMessage(q)}
                      className="min-h-[42px] rounded-xl border border-slate-200/90 bg-white px-4 py-2.5 text-right text-xs font-semibold text-slate-700 transition-colors hover:border-[#6D28D9]/50 hover:bg-violet-50/60 hover:text-[#6D28D9] dark:border-violet-900/50 dark:bg-[#191625] dark:text-slate-200 dark:hover:border-violet-600 dark:hover:text-violet-300 cursor-pointer"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isUser ? 'items-start' : 'items-end'}`}
                >
                  <div
                    className={`max-w-[90%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                      isUser
                        ? 'bg-gradient-to-l from-[#6D28D9] to-[#8B5CF6] text-white shadow-xs'
                        : 'border border-slate-200/90 bg-white text-slate-800 shadow-xs dark:border-violet-900/50 dark:bg-[#191625] dark:text-slate-200'
                    }`}
                  >
                    {isUser ? (
                      <p>{msg.text}</p>
                    ) : msg.text ? (
                      renderFormattedText(msg.text)
                    ) : (
                      <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <Loader2 className="h-4 w-4 animate-spin text-[#6D28D9]" />
                        <span>جاري التفكير...</span>
                      </div>
                    )}
                  </div>

                  {!isUser && msg.text && !isStreaming && (
                    <button
                      type="button"
                      onClick={() => handleCopy(msg.id, msg.text)}
                      className="mt-1 inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-slate-500 hover:text-[#6D28D9] dark:text-slate-400 dark:hover:text-violet-300 cursor-pointer"
                    >
                      {copiedId === msg.id ? (
                        <>
                          <Check className="h-3 w-3 text-[#059669]" />
                          <span className="text-[#059669]">تم النسخ</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" />
                          <span>نسخ الإجابة</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              );
            })
          )}

          {errorMsg && (
            <div
              className="flex items-start gap-2.5 rounded-xl border border-rose-300 bg-rose-50 p-3.5 text-xs leading-relaxed text-[#881337] dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-200"
              role="alert"
            >
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(input);
          }}
          className="border-t border-slate-200/80 bg-white/95 p-4 dark:border-violet-900/60 dark:bg-[#191625]"
        >
          <div className="flex items-center gap-2">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="اكتب سؤالك هنا..."
              disabled={isStreaming}
              className="h-11 flex-1 rounded-xl border border-slate-200 bg-slate-50/70 px-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#6D28D9] focus:bg-white focus:outline-none dark:border-violet-900/60 dark:bg-[#13111C] dark:text-white dark:placeholder:text-slate-500"
            />
            <button
              type="submit"
              disabled={isStreaming || !input.trim()}
              className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-l from-[#6D28D9] to-[#881337] text-white shadow-sm transition-opacity hover:opacity-95 disabled:opacity-45 shrink-0 cursor-pointer"
              aria-label="إرسال السؤال"
            >
              {isStreaming ? (
                <Loader2 className="h-4.5 w-4.5 animate-spin" />
              ) : (
                <Send className="h-4.5 w-4.5" />
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
