import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { TextToSpeech, type SpeechSynthesisVoice as CapVoice } from '@capacitor-community/text-to-speech';
import { Pause, Play, Settings2, Square, Volume2 } from 'lucide-react';

export type SpeechSpeed = 0.75 | 1 | 1.25;

interface SmartTTSControllerProps {
  activePageTitle: string;
  activePageNumber: number;
  activeSpeechText: string;
  externalTriggerId: string | null;
  onClearExternalTrigger: () => void;
}

interface SystemVoiceOption {
  id: string;
  label: string;
  lang: string;
  nativeIndex?: number;
  webVoice?: SpeechSynthesisVoice;
}

function splitIntoSpeechChunks(rawText: string): string[] {
  const cleaned = rawText.replace(/\s+/g, ' ').trim();
  if (!cleaned) return [];

  const parts = cleaned
    .split(/(?<=[.!?؟؛،\n])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const chunks: string[] = [];
  let buffer = '';

  for (const part of parts) {
    if (!buffer) {
      buffer = part;
    } else if (buffer.length + part.length + 1 <= 170) {
      buffer = `${buffer} ${part}`;
    } else {
      chunks.push(buffer);
      buffer = part;
    }
  }
  if (buffer) {
    chunks.push(buffer);
  }

  return chunks.length > 0 ? chunks : [cleaned];
}

function pickPreferredArabicLang(languages: string[]): string {
  const lower = languages.map((l) => l.toLowerCase());
  const candidates = ['ar-eg', 'ar-sa', 'ar-ae', 'ar'];
  for (const candidate of candidates) {
    const idx = lower.indexOf(candidate);
    if (idx !== -1) return languages[idx];
  }
  const anyArIdx = lower.findIndex((l) => l.startsWith('ar'));
  if (anyArIdx !== -1) return languages[anyArIdx];
  return 'ar-EG';
}

export const SmartTTSController: React.FC<SmartTTSControllerProps> = ({
  activePageTitle,
  activePageNumber,
  activeSpeechText,
  externalTriggerId,
  onClearExternalTrigger,
}) => {
  const isNativeAndroid = useMemo(
    () => Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android',
    []
  );
  const isNativePlatform = useMemo(() => Capacitor.isNativePlatform(), []);

  const [status, setStatus] = useState<'idle' | 'speaking' | 'paused'>('idle');
  const [speed, setSpeed] = useState<SpeechSpeed>(1);
  const [voiceOptions, setVoiceOptions] = useState<SystemVoiceOption[]>([]);
  const [selectedVoiceId, setSelectedVoiceId] = useState<string>('system-default');
  const [nativeLang, setNativeLang] = useState<string>('ar-EG');
  const [needsAndroidVoiceInstall, setNeedsAndroidVoiceInstall] = useState(false);
  const [unsupportedNotice, setUnsupportedNotice] = useState(false);

  const sessionRef = useRef(0);
  const chunkIndexRef = useRef(0);
  const activeChunksRef = useRef<string[]>([]);

  // Load Android native TTS voices/languages OR Web Speech API voices
  useEffect(() => {
    let cancelled = false;

    if (isNativePlatform) {
      (async () => {
        try {
          const [langsRes, voicesRes] = await Promise.all([
            TextToSpeech.getSupportedLanguages().catch(() => ({ languages: [] as string[] })),
            TextToSpeech.getSupportedVoices().catch(() => ({ voices: [] as CapVoice[] })),
          ]);

          if (cancelled) return;

          const langs = langsRes.languages || [];
          const bestLang = pickPreferredArabicLang(langs);
          setNativeLang(bestLang);

          const hasArabic =
            langs.some((l) => l.toLowerCase().startsWith('ar')) ||
            (voicesRes.voices || []).some((v) => v.lang?.toLowerCase().startsWith('ar'));

          if (!hasArabic && isNativeAndroid) {
            const check = await TextToSpeech.isLanguageSupported({ lang: 'ar' }).catch(() => ({
              supported: true,
            }));
            if (!cancelled && !check.supported) {
              setNeedsAndroidVoiceInstall(true);
            }
          }

          const arVoices: SystemVoiceOption[] = [];
          (voicesRes.voices || []).forEach((v, idx) => {
            if (v.lang && v.lang.toLowerCase().startsWith('ar')) {
              arVoices.push({
                id: `native-${idx}`,
                label: `${v.name || 'صوت عربي'} (${v.lang})`,
                lang: v.lang,
                nativeIndex: idx,
              });
            }
          });
          setVoiceOptions(arVoices);
        } catch {
          // Keep default Android system locale fallback
        }
      })();

      return () => {
        cancelled = true;
      };
    }

    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return;
    }

    const loadWebVoices = () => {
      const voices = window.speechSynthesis.getVoices();
      const arVoices: SystemVoiceOption[] = voices
        .filter((v) => v.lang.toLowerCase().startsWith('ar'))
        .map((v, idx) => ({
          id: `web-${idx}-${v.voiceURI}`,
          label: `${v.name} (${v.lang})`,
          lang: v.lang,
          webVoice: v,
        }));
      setVoiceOptions(arVoices);
    };

    loadWebVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', loadWebVoices);
    return () => {
      cancelled = true;
      window.speechSynthesis.removeEventListener?.('voiceschanged', loadWebVoices);
    };
  }, [isNativePlatform, isNativeAndroid]);

  const stopEngineOnly = useCallback(async () => {
    sessionRef.current += 1;
    if (isNativePlatform) {
      try {
        await TextToSpeech.stop();
      } catch {
        // Ignore stop errors
      }
    } else if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }, [isNativePlatform]);

  const stopSpeech = useCallback(async () => {
    await stopEngineOnly();
    chunkIndexRef.current = 0;
    activeChunksRef.current = [];
    setStatus('idle');
  }, [stopEngineOnly]);

  const speakChunksFrom = useCallback(
    async (chunks: string[], startIndex: number, rate: SpeechSpeed, voiceId: string) => {
      if (!chunks.length || startIndex >= chunks.length) {
        chunkIndexRef.current = 0;
        setStatus('idle');
        return;
      }

      if (!isNativePlatform && (typeof window === 'undefined' || !('speechSynthesis' in window))) {
        setUnsupportedNotice(true);
        return;
      }

      setUnsupportedNotice(false);
      await stopEngineOnly();

      const mySession = sessionRef.current;
      activeChunksRef.current = chunks;
      chunkIndexRef.current = startIndex;
      setStatus('speaking');

      const chosenOption = voiceOptions.find((v) => v.id === voiceId);

      if (isNativePlatform) {
        for (let i = startIndex; i < chunks.length; i += 1) {
          if (sessionRef.current !== mySession) return;
          chunkIndexRef.current = i;
          try {
            await TextToSpeech.speak({
              text: chunks[i],
              lang: chosenOption?.lang || nativeLang || 'ar-EG',
              rate,
              pitch: 1.0,
              volume: 1.0,
              ...(chosenOption?.nativeIndex !== undefined ? { voice: chosenOption.nativeIndex } : {}),
            });
          } catch {
            if (sessionRef.current === mySession) {
              setStatus('idle');
            }
            return;
          }
        }
        if (sessionRef.current === mySession) {
          chunkIndexRef.current = 0;
          setStatus('idle');
        }
        return;
      }

      // Web Speech API (uses Android system TTS engine when opened in Android Chrome/WebView)
      const speakWebChunk = (index: number) => {
        if (sessionRef.current !== mySession) return;
        if (index >= chunks.length) {
          chunkIndexRef.current = 0;
          setStatus('idle');
          return;
        }

        chunkIndexRef.current = index;
        const utterance = new SpeechSynthesisUtterance(chunks[index]);

        if (chosenOption?.webVoice) {
          utterance.voice = chosenOption.webVoice;
          utterance.lang = chosenOption.webVoice.lang;
        } else {
          // Prefer device's default Arabic system voice without forcing a foreign voice
          const defaultSysAr =
            voiceOptions.find((v) => v.webVoice?.default)?.webVoice ||
            voiceOptions.find((v) => v.lang.toLowerCase() === 'ar-eg')?.webVoice ||
            voiceOptions.find((v) => v.lang.toLowerCase() === 'ar-sa')?.webVoice ||
            voiceOptions[0]?.webVoice;

          if (defaultSysAr) {
            utterance.voice = defaultSysAr;
            utterance.lang = defaultSysAr.lang;
          } else {
            utterance.lang = 'ar-EG';
          }
        }

        utterance.rate = rate;
        utterance.pitch = 1;

        utterance.onend = () => {
          if (sessionRef.current === mySession) {
            speakWebChunk(index + 1);
          }
        };

        utterance.onerror = () => {
          if (sessionRef.current === mySession) {
            setStatus('idle');
          }
        };

        window.speechSynthesis.speak(utterance);
      };

      speakWebChunk(startIndex);
    },
    [isNativePlatform, nativeLang, stopEngineOnly, voiceOptions]
  );

  const startFreshSpeech = useCallback(
    (text: string, rate: SpeechSpeed, voiceId = selectedVoiceId) => {
      const chunks = splitIntoSpeechChunks(text);
      if (!chunks.length) return;
      void speakChunksFrom(chunks, 0, rate, voiceId);
    },
    [selectedVoiceId, speakChunksFrom]
  );

  // Triggered when user clicks inline "استمع للصفحة" inside any page card
  useEffect(() => {
    if (externalTriggerId && activeSpeechText) {
      startFreshSpeech(activeSpeechText, speed);
      onClearExternalTrigger();
    }
  }, [externalTriggerId, activeSpeechText, speed, startFreshSpeech, onClearExternalTrigger]);

  // Clean up paused buffer when active page text changes while paused or idle
  useEffect(() => {
    if (status !== 'speaking') {
      chunkIndexRef.current = 0;
      activeChunksRef.current = [];
      if (status === 'paused') {
        setStatus('idle');
      }
    }
  }, [activeSpeechText]);

  // Clean up speech when leaving reader view
  useEffect(() => {
    return () => {
      void stopEngineOnly();
    };
  }, [stopEngineOnly]);

  const handleTogglePlayPause = async () => {
    if (status === 'idle') {
      startFreshSpeech(activeSpeechText, speed);
    } else if (status === 'speaking') {
      await stopEngineOnly();
      setStatus('paused');
    } else if (status === 'paused') {
      const chunks =
        activeChunksRef.current.length > 0
          ? activeChunksRef.current
          : splitIntoSpeechChunks(activeSpeechText);
      const resumeIndex = Math.min(chunkIndexRef.current, Math.max(0, chunks.length - 1));
      await speakChunksFrom(chunks, resumeIndex, speed, selectedVoiceId);
    }
  };

  const handleSpeedChange = (newSpeed: SpeechSpeed) => {
    setSpeed(newSpeed);
    if (status === 'speaking') {
      const chunks =
        activeChunksRef.current.length > 0
          ? activeChunksRef.current
          : splitIntoSpeechChunks(activeSpeechText);
      void speakChunksFrom(chunks, chunkIndexRef.current, newSpeed, selectedVoiceId);
    }
  };

  const handleVoiceChange = (newVoiceId: string) => {
    setSelectedVoiceId(newVoiceId);
    if (status === 'speaking') {
      const chunks =
        activeChunksRef.current.length > 0
          ? activeChunksRef.current
          : splitIntoSpeechChunks(activeSpeechText);
      void speakChunksFrom(chunks, chunkIndexRef.current, speed, newVoiceId);
    }
  };

  const handleOpenAndroidTTSSettings = async () => {
    if (!isNativeAndroid) return;
    try {
      await TextToSpeech.openInstall();
    } catch {
      // Ignore if unavailable
    }
  };

  return (
    <div className="fixed bottom-5 left-5 z-40 flex flex-col items-end gap-2.5">
      {unsupportedNotice && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-medium text-[#881337] shadow-lg dark:border-rose-900 dark:bg-rose-950/90 dark:text-rose-200">
          متصفحك لا يدعم ميزة القراءة الصوتية؛ ستعمل تلقائياً عبر صوت النظام عند التثبيت كتطبيق أندرويد.
        </div>
      )}

      {needsAndroidVoiceInstall && isNativeAndroid && (
        <button
          type="button"
          onClick={handleOpenAndroidTTSSettings}
          className="inline-flex items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-900 shadow-lg dark:border-amber-800 dark:bg-amber-950/90 dark:text-amber-200 cursor-pointer"
        >
          <Settings2 className="h-3.5 w-3.5" aria-hidden="true" />
          <span>تفعيل حزمة الصوت العربي في نظام الأندرويد</span>
        </button>
      )}

      {/* Mini Control Bar while reading */}
      {status !== 'idle' && (
        <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-violet-200/80 glass-surface px-3.5 py-2.5 shadow-xl dark:border-violet-800/60">
          <div className="max-w-[175px] pl-2 border-l border-slate-200 dark:border-violet-900/70">
            <div className="text-[11px] font-semibold text-[#6D28D9] dark:text-violet-300">
              صفحة {activePageNumber} · {isNativeAndroid ? 'صوت نظام الأندرويد' : 'صوت النظام'}
            </div>
            <div className="truncate text-xs font-medium text-slate-700 dark:text-slate-200">
              {activePageTitle}
            </div>
          </div>

          {/* Pause / Resume */}
          <button
            type="button"
            onClick={handleTogglePlayPause}
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-100 text-[#6D28D9] transition-colors hover:bg-violet-200 dark:bg-violet-900/60 dark:text-violet-200 dark:hover:bg-violet-800/70 cursor-pointer"
            aria-label={status === 'speaking' ? 'إيقاف مؤقت' : 'استئناف'}
            title={status === 'speaking' ? 'إيقاف مؤقت' : 'استئناف'}
          >
            {status === 'speaking' ? <Pause className="h-4.5 w-4.5" /> : <Play className="h-4.5 w-4.5" />}
          </button>

          {/* Stop */}
          <button
            type="button"
            onClick={() => void stopSpeech()}
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-100 text-[#881337] transition-colors hover:bg-rose-200 dark:bg-rose-950/70 dark:text-rose-300 dark:hover:bg-rose-900/70 cursor-pointer"
            aria-label="إيقاف القراءة"
            title="إيقاف"
          >
            <Square className="h-4 w-4 fill-current" />
          </button>

          {/* Speed Selector */}
          <div className="flex items-center gap-1 rounded-xl bg-slate-100 p-1 dark:bg-[#13111C]">
            {([0.75, 1, 1.25] as SpeechSpeed[]).map((rate) => (
              <button
                key={rate}
                type="button"
                onClick={() => handleSpeedChange(rate)}
                className={`min-h-[32px] rounded-lg px-2 text-xs font-mono-num font-semibold transition-colors cursor-pointer ${
                  speed === rate
                    ? 'bg-[#6D28D9] text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                {rate}x
              </button>
            ))}
          </div>

          {/* System Voice Selector when Arabic system voices are available */}
          {voiceOptions.length > 0 && (
            <select
              value={selectedVoiceId}
              onChange={(e) => handleVoiceChange(e.target.value)}
              aria-label="اختيار صوت نظام الأندرويد"
              className="max-w-[155px] rounded-xl border border-slate-200 bg-white/90 px-2.5 py-1.5 text-xs font-medium text-slate-700 outline-none focus:border-[#6D28D9] dark:border-violet-900/60 dark:bg-[#13111C] dark:text-slate-200"
            >
              <option value="system-default">صوت النظام الافتراضي</option>
              {voiceOptions.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.label}
                </option>
              ))}
            </select>
          )}
        </div>
      )}

      {/* Floating Action Button (Gradient Violet / Burgundy) */}
      <button
        type="button"
        onClick={() => void handleTogglePlayPause()}
        className="flex h-14 items-center gap-2.5 rounded-2xl bg-gradient-to-l from-[#6D28D9] via-[#7C2D8C] to-[#881337] px-4 text-sm font-bold text-white shadow-lg shadow-violet-900/25 transition-transform hover:scale-[1.03] active:scale-[0.97] cursor-pointer"
        aria-label={status === 'idle' ? 'تشغيل القارئ الذكي للصفحة الحالية' : 'التحكم في القارئ الذكي'}
      >
        <Volume2 className="h-5 w-5 shrink-0" aria-hidden="true" />
        <span className="whitespace-nowrap">
          {status === 'idle'
            ? 'القارئ الذكي'
            : status === 'speaking'
            ? 'جاري القراءة...'
            : 'متوقف مؤقتاً'}
        </span>
      </button>
    </div>
  );
};
