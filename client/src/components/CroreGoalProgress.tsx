import React from 'react';
import { Sparkles, Trophy, CheckCircle2, Flame, Award } from 'lucide-react';

interface CroreGoalProgressProps {
  currentCount: number;
}

const CRORE_TARGET = 10000000; // 1,00,00,000 (1 Crore) Ram Naam

const MILESTONES = [
  { count: 100000, label: '1 Lakh' },
  { count: 1000000, label: '10 Lakh' },
  { count: 2500000, label: '25 Lakh' },
  { count: 5000000, label: '50 Lakh' },
  { count: 10000000, label: '1 Crore' },
];

export const CroreGoalProgress: React.FC<CroreGoalProgressProps> = ({ currentCount }) => {
  const percentage = Math.min(100, (currentCount / CRORE_TARGET) * 100);
  const formattedPct = percentage < 0.01 && currentCount > 0 ? percentage.toFixed(4) : percentage.toFixed(2);
  const remaining = Math.max(0, CRORE_TARGET - currentCount);

  return (
    <div className="w-full theme-card rounded-3xl p-5 mb-6 relative overflow-hidden">
      {/* Sacred Decorative Background Ornament */}
      <div
        className="absolute -right-6 -bottom-6 w-32 h-32 rounded-full blur-xl pointer-events-none"
        style={{ backgroundColor: 'var(--color-aura-1)' }}
      />

      {/* Header */}
      <div className="flex items-center justify-between mb-3 relative z-10">
        <div className="flex items-center gap-2.5">
          <div className="p-2.5 rounded-2xl theme-btn-primary">
            <Trophy className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-heading font-bold text-base text-theme-text flex items-center gap-1.5">
              <span>1 Crore Ram Naam Mahayajna</span>
              <Sparkles className="w-4 h-4 text-theme-accent-text" />
            </h3>
            <p className="text-[11px] text-theme-text-muted">
              Sacred milestone target of 1,00,00,000 (10 Million) Ram Naam chants
            </p>
          </div>
        </div>

        <span className="font-mono text-xs font-extrabold text-theme-accent-text bg-theme-muted px-3 py-1 rounded-full border border-theme-border-subtle">
          {formattedPct}%
        </span>
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-theme-bar-track rounded-full h-4 overflow-hidden p-0.5 relative mb-3 shadow-inner">
        <div
          className="h-full rounded-full transition-all duration-500 ease-out shadow-sm"
          style={{
            width: `${Math.max(1, percentage)}%`,
            backgroundImage: 'linear-gradient(to right, var(--color-bar-to), var(--color-bar-from))',
          }}
        />
      </div>

      {/* Count Details */}
      <div className="flex items-center justify-between text-xs mb-4">
        <div>
          <span className="text-theme-text-muted text-[10px] block">Completed So Far</span>
          <span className="font-heading font-bold text-theme-accent-text text-sm">
            {currentCount.toLocaleString()}
          </span>
        </div>
        <div className="text-right">
          <span className="text-theme-text-muted text-[10px] block">Remaining to 1 Crore</span>
          <span className="font-mono font-bold text-theme-text-secondary text-xs">
            {remaining.toLocaleString()}
          </span>
        </div>
      </div>

      {/* Milestone Checkpoints */}
      <div className="border-t border-theme-border-subtle pt-3">
        <span className="text-[10px] font-semibold text-theme-text-muted block mb-2 uppercase tracking-wider">
          Mahayajna Milestones
        </span>
        <div className="grid grid-cols-5 gap-1.5 text-center">
          {MILESTONES.map((m) => {
            const isReached = currentCount >= m.count;
            return (
              <div
                key={m.label}
                className={`p-1.5 rounded-xl border text-[10px] transition-all ${
                  isReached
                    ? 'bg-theme-muted border-theme-border text-theme-accent-text font-bold'
                    : 'bg-theme-subtle border-theme-border-subtle text-theme-text-muted'
                }`}
              >
                <div className="flex justify-center mb-0.5">
                  {isReached ? (
                    <CheckCircle2 className="w-3 h-3 text-theme-accent-text" />
                  ) : (
                    <Award className="w-3 h-3 text-theme-text-muted opacity-60" />
                  )}
                </div>
                <span className="block leading-tight">{m.label}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
