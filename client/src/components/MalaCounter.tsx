import React, { useState, useRef, useEffect, useCallback } from 'react';
import { PenTool, Hand, Sparkles, CheckCircle2, History, ArrowRight } from 'lucide-react';
import { useJap } from '../context/JapContext';
import { useLanguage } from '../context/LanguageContext';

interface MalaCounterProps {
  onNavigate?: (page: string) => void;
}

export const MalaCounter: React.FC<MalaCounterProps> = ({ onNavigate }) => {
  const {
    lifetimeCount,
    todayCount,
    currentBead,
    todayMalas,
    totalMalas,
    incrementCount,
    selectedDarshanId,
  } = useJap();

  const { language, t } = useLanguage();
  const [mode, setMode] = useState<'tap' | 'likhit'>('tap');
  const [likhitInput, setLikhitInput] = useState('');
  const [writtenNames, setWrittenNames] = useState<string[]>([]);
  const [isTapping, setIsTapping] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const counterButtonRef = useRef<HTMLButtonElement>(null);
  const tapAnimationTimerRef = useRef<number | null>(null);

  // Mantras according to language
  const ramDisplay = language === 'gu' ? 'શ્રી રામ' : language === 'hi' ? 'श्री राम' : 'Shri Ram';
  const lastTapRef = useRef<number>(0);

  const handleTap = useCallback(() => {
    const now = Date.now();
    // Prevent accidental hardware bounce or duplicate touch/click jitter under 75ms
    if (now - lastTapRef.current < 75) {
      return;
    }
    lastTapRef.current = now;
    setIsTapping(true);
    incrementCount(1);
    if (tapAnimationTimerRef.current !== null) {
      window.clearTimeout(tapAnimationTimerRef.current);
    }
    tapAnimationTimerRef.current = window.setTimeout(() => {
      setIsTapping(false);
      tapAnimationTimerRef.current = null;
    }, 150);
  }, [incrementCount]);

  useEffect(() => {
    return () => {
      if (tapAnimationTimerRef.current !== null) {
        window.clearTimeout(tapAnimationTimerRef.current);
      }
    };
  }, []);

  const handleLikhitChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setLikhitInput(val);

    const normalized = val.trim().toLowerCase();
    if (
      normalized === 'ram' ||
      normalized === 'shri ram' ||
      val.trim() === 'राम' ||
      val.trim() === 'श्री राम' ||
      val.trim() === 'રામ' ||
      val.trim() === 'શ્રી રામ'
    ) {
      incrementCount(1);
      setWrittenNames((prev) => [ramDisplay, ...prev.slice(0, 15)]);
      setLikhitInput('');
    }
  };

  // Keyboard shortcut: single Spacebar or Enter press (no auto-repeat on hold)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (mode === 'tap' && (e.code === 'Space' || e.key === 'Enter')) {
        if (e.target === document.body || e.target === counterButtonRef.current) {
          e.preventDefault();
          if (e.repeat) {
            return;
          }
          handleTap();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mode, handleTap]);

  return (
    <div className="w-full flex flex-col items-center">
      {/* Mode Switcher */}
      <div className="flex items-center gap-1 bg-theme-muted border border-theme-border-subtle p-1 rounded-full text-xs font-semibold mb-6 shadow-inner">
        <button
          type="button"
          onClick={() => setMode('tap')}
          className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full transition-all ${
            mode === 'tap'
              ? 'theme-btn-primary'
              : 'text-theme-text-secondary hover:text-theme-text'
          }`}
        >
          <Hand className="w-3.5 h-3.5" />
          <span>{t.tapJapMode}</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('likhit');
            setTimeout(() => inputRef.current?.focus(), 100);
          }}
          className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full transition-all ${
            mode === 'likhit'
              ? 'theme-btn-primary'
              : 'text-theme-text-secondary hover:text-theme-text'
          }`}
        >
          <PenTool className="w-3.5 h-3.5" />
          <span>{t.likhitJapMode}</span>
        </button>
      </div>

      {/* Mala & Bead Progress Header */}
      <div className="w-full max-w-md theme-card rounded-2xl p-4 mb-6">
        <div className="flex items-center justify-between text-xs font-semibold text-theme-text-secondary mb-2">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-theme-primary animate-pulse" />
            <span>
              {t.malaProgress}: <strong className="text-theme-accent-text text-sm">{currentBead} / 108</strong>
            </span>
          </div>
          <div className="flex items-center gap-1">
            <span className="text-theme-text-muted">{t.todayMalas}:</span>
            <span className="text-theme-accent-text font-bold text-sm bg-theme-muted px-2 py-0.5 rounded-md">
              {todayMalas} 📿
            </span>
          </div>
        </div>

        {/* 108 Mala Beads Mini-Bar */}
        <div className="w-full bg-theme-bar-track rounded-full h-3 overflow-hidden p-0.5 relative">
          <div
            className="h-full rounded-full transition-all duration-150"
            style={{
              width: `${(currentBead / 108) * 100}%`,
              backgroundImage: 'linear-gradient(to right, var(--color-bar-to), var(--color-bar-from))',
            }}
          />
        </div>
        <div className="flex justify-between items-center text-[10px] text-theme-text-muted mt-1.5 px-0.5">
          <span>0 (Start)</span>
          <span className="font-semibold text-theme-accent-text">Sumeru / Meru (108)</span>
          <span>
            {108 - currentBead} {t.beadCount} remaining
          </span>
        </div>
      </div>

      {/* Main Counting Area */}
      {mode === 'tap' ? (
        <div className="relative flex flex-col items-center justify-center my-2">
          {/* Decorative Outer Aura */}
          <div
            className="absolute w-72 h-72 sm:w-80 sm:h-80 rounded-full blur-2xl -z-10 animate-pulse"
            style={{
              backgroundImage: 'linear-gradient(to top right, var(--color-aura-1), var(--color-aura-2))',
            }}
          />

          {/* Big Circular Sacred Tap Button */}
          <button
            ref={counterButtonRef}
            type="button"
            onClick={handleTap}
            className={`w-64 h-64 sm:w-72 sm:h-72 select-none touch-manipulation cursor-pointer rounded-full shadow-theme-lg sacred-glow border-4 flex flex-col items-center justify-center relative overflow-hidden transition-all transform active:scale-95 ${
              isTapping ? 'animate-ram-tap scale-95' : 'hover:scale-[1.02]'
            }`}
            style={{
              color: 'var(--color-counter-text)',
              borderColor: 'var(--color-counter-border)',
              backgroundImage:
                'radial-gradient(circle at 50% 28%, rgba(255,255,255,0.22) 0%, rgba(0,0,0,0.12) 100%), linear-gradient(180deg, var(--color-counter-from) 0%, var(--color-counter-via) 55%, var(--color-counter-to) 100%)',
            }}
          >
            {/* Sacred Darshan Backdrop Icon / Image */}
            <div className="absolute inset-0 opacity-25 pointer-events-none mix-blend-overlay">
              <img
                src={`${import.meta.env.BASE_URL}assets/ram/darshan_${selectedDarshanId}.png`}
                alt="Shri Ram"
                className="w-full h-full object-cover object-top"
                onError={(e) => {
                  (e.target as HTMLElement).style.display = 'none';
                }}
              />
            </div>

            <span
              className="text-xs uppercase tracking-widest font-medium mb-1"
              style={{ color: 'var(--color-counter-subtext)' }}
            >
              {t.ramMantra}
            </span>
            <span className="font-sacred text-5xl sm:text-6xl font-extrabold tracking-wide drop-shadow-md py-2">
              {ramDisplay}
            </span>
            <span
              className="text-xs font-medium tracking-wide mt-1"
              style={{ color: 'var(--color-counter-subtext)' }}
            >
              {t.tapToCount}
            </span>

            {/* Current Bead Floating Badge */}
            <div
              className="mt-3 backdrop-blur-sm border px-3 py-1 rounded-full text-xs font-mono font-bold"
              style={{
                backgroundColor: 'var(--color-counter-badge-bg)',
                borderColor: 'var(--color-counter-border)',
                color: 'var(--color-counter-badge-text)',
              }}
            >
              Bead #{currentBead === 0 ? 108 : currentBead}
            </div>
          </button>
        </div>
      ) : (
        /* Likhit Jap Mode */
        <div className="w-full max-w-md flex flex-col items-center">
          <div className="w-full bg-theme-subtle border-2 border-dashed border-theme-border rounded-2xl p-6 text-center shadow-theme-sm relative min-h-[220px] flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-center gap-1.5 text-theme-accent-text font-sacred text-lg mb-2">
                <Sparkles className="w-4 h-4" />
                <span>{t.likhitJapMode}</span>
              </div>
              <p className="text-xs text-theme-text-muted mb-4">
                Type "Ram" or "राम" or "રામ" below. Each submission increments your sacred count.
              </p>

              {/* Animated Stream of Written Names */}
              <div className="flex flex-wrap gap-2 justify-center mb-4 min-h-[50px] overflow-hidden">
                {writtenNames.map((name, i) => (
                  <span
                    key={i}
                    className="font-sacred text-sm font-bold text-theme-accent-text bg-theme-muted px-2.5 py-0.5 rounded-full animate-fade-in"
                  >
                    {name}
                  </span>
                ))}
              </div>
            </div>

            <input
              ref={inputRef}
              type="text"
              value={likhitInput}
              onChange={handleLikhitChange}
              placeholder={t.typeRamPlaceholder}
              className="w-full px-4 py-3 rounded-xl theme-input font-sacred text-lg text-center shadow-inner"
              autoFocus
            />
          </div>
        </div>
      )}

      {/* Summary Counters Bar */}
      <div className="w-full max-w-md grid grid-cols-2 gap-3 mt-6">
        <div
          onClick={() => onNavigate?.('history')}
          className="theme-card rounded-2xl p-4 text-center cursor-pointer hover:border-theme-primary transition-all hover:scale-[1.01] group"
          title="Click to view chanting history and graphs"
        >
          <span className="text-xs text-theme-text-muted font-medium block mb-1 group-hover:text-theme-accent-text transition-colors">
            {t.todayCount}
          </span>
          <span className="font-heading text-2xl sm:text-3xl font-bold text-theme-accent-text">
            {todayCount.toLocaleString()}
          </span>
          <span className="text-[11px] text-theme-text-muted block mt-0.5">
            ({todayMalas} malas + {currentBead} beads)
          </span>
        </div>

        <div
          onClick={() => onNavigate?.('history')}
          className="theme-card rounded-2xl p-4 text-center cursor-pointer hover:border-theme-primary transition-all hover:scale-[1.01] group"
          title="Click to view chanting history and graphs"
        >
          <span className="text-xs text-theme-text-muted font-medium block mb-1 group-hover:text-theme-accent-text transition-colors">
            {t.lifetimeCount}
          </span>
          <span className="font-heading text-2xl sm:text-3xl font-bold text-theme-text">
            {lifetimeCount.toLocaleString()}
          </span>
          <span className="text-[11px] text-theme-text-muted block mt-0.5">
            ({totalMalas.toLocaleString()} total malas)
          </span>
        </div>
      </div>

      {/* Direct 1-Click History Navigation Link */}
      {onNavigate && (
        <button
          type="button"
          onClick={() => onNavigate('history')}
          className="w-full max-w-md mt-3 py-2.5 px-4 rounded-2xl border border-theme-border bg-theme-muted hover:bg-theme-hover text-theme-text text-xs font-semibold flex items-center justify-center gap-2 transition-all shadow-theme-sm active:scale-98 group cursor-pointer"
        >
          <History className="w-4 h-4 text-theme-accent-text group-hover:rotate-[-20deg] transition-transform" />
          <span>View Chanting History & Graphs</span>
          <ArrowRight className="w-3.5 h-3.5 opacity-70 group-hover:translate-x-0.5 transition-transform" />
        </button>
      )}
    </div>
  );
};
