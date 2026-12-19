import React, { useState } from 'react';
import { Sparkles, ChevronDown, ChevronUp, Image as ImageIcon } from 'lucide-react';
import { MalaCounter } from '../components/MalaCounter';
import { TargetProgress } from '../components/TargetProgress';
import { PwaInstallPrompt } from '../components/PwaInstallPrompt';
import { useJap } from '../context/JapContext';
import { useLanguage } from '../context/LanguageContext';

interface HomePageProps {
  onNavigate: (page: string) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onNavigate }) => {
  const { selectedDarshanId } = useJap();
  const { t } = useLanguage();
  const [isExpanded, setIsExpanded] = useState(true);

  return (
    <div className="w-full flex flex-col items-center pb-20 sm:pb-8">
      {/* Installable PWA Banner */}
      <PwaInstallPrompt />

      {/* Divine Darshan (God's Darshan) Showcase Card */}
      <section
        aria-label="Divine Darshan"
        className="w-full max-w-md mx-auto mb-5 px-1"
      >
        <div className="relative theme-card rounded-3xl p-3 sm:p-4 shadow-theme-md overflow-hidden transition-all duration-300">
          {/* Subtle Decorative Aura */}
          <div
            className="absolute -top-10 -right-10 w-32 h-32 rounded-full blur-2xl pointer-events-none"
            style={{ backgroundColor: 'var(--color-aura-1)' }}
          />
          <div
            className="absolute -bottom-10 -left-10 w-32 h-32 rounded-full blur-2xl pointer-events-none"
            style={{ backgroundColor: 'var(--color-aura-2)' }}
          />

          {/* Header Row: Title & Action Controls */}
          <div className="flex items-center justify-between gap-2 mb-2.5 relative z-10">
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-xl theme-btn-primary">
                <Sparkles className="w-4 h-4" />
              </span>
              <div>
                <h2 className="font-heading font-bold text-sm sm:text-base text-theme-text leading-tight">
                  {t.divineDarshanTitle}
                </h2>
                <span className="text-[10px] text-theme-accent-text font-sacred font-semibold">
                  ॥ सियावर रामचंद्र की जय ॥
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onNavigate('darshan')}
                className="px-2.5 py-1 text-xs font-semibold text-theme-accent-text bg-theme-muted hover:bg-theme-hover border border-theme-border rounded-full flex items-center gap-1 transition-all shadow-theme-sm cursor-pointer active:scale-95"
                title={t.changeDarshan}
              >
                <ImageIcon className="w-3.5 h-3.5 text-theme-accent-text" />
                <span>{t.changeDarshan}</span>
              </button>

              <button
                type="button"
                onClick={() => setIsExpanded(!isExpanded)}
                className="p-1 text-theme-text-muted hover:text-theme-text rounded-full transition-colors cursor-pointer"
                title={isExpanded ? 'Collapse' : 'Expand'}
                aria-label={isExpanded ? 'Collapse' : 'Expand'}
              >
                {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Collapsible Image Frame */}
          {isExpanded && (
            <div
              onClick={() => onNavigate('darshan')}
              className="relative w-full aspect-[16/10] sm:aspect-[16/9] rounded-2xl overflow-hidden shadow-inner border border-theme-border-subtle cursor-pointer group bg-theme-muted"
              title="Click to view all Shri Ram wallpapers"
            >
              <img
                src={`${import.meta.env.BASE_URL}assets/ram/darshan_${selectedDarshanId}.png`}
                alt="Lord Shri Ram Divine Darshan"
                className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                loading="eager"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  if (!target.src.includes('darshan_1.png')) {
                    target.src = `${import.meta.env.BASE_URL}assets/ram/darshan_1.png`;
                  }
                }}
              />

              {/* Devotional Gradient Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/10 opacity-90 group-hover:opacity-100 transition-opacity" />

              {/* Bottom Caption Pill */}
              <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-white">
                <span className="font-sacred text-xs sm:text-sm font-bold drop-shadow-md tracking-wide">
                  श्री राम दर्शन #{selectedDarshanId}
                </span>
                <span className="text-[10px] text-amber-200 bg-black/40 backdrop-blur-sm px-2 py-0.5 rounded-full border border-amber-300/30">
                  {t.changeDarshan} 📿
                </span>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Main Mala Counter */}
      <MalaCounter onNavigate={onNavigate} />

      {/* Target Progress & Streaks */}
      <TargetProgress onNavigate={onNavigate} />
    </div>
  );
};
