import React, { useState } from 'react';
import { Target, Flame, Trophy, Edit3, Check } from 'lucide-react';
import { useJap } from '../context/JapContext';
import { useLanguage } from '../context/LanguageContext';

interface TargetProgressProps {
  onNavigate?: (page: string) => void;
}

export const TargetProgress: React.FC<TargetProgressProps> = ({ onNavigate }) => {
  const {
    todayCount,
    todayMalas,
    targetMalas,
    targetCount,
    setTargetMalas,
    currentStreak,
    longestStreak,
  } = useJap();

  const { t } = useLanguage();
  const [isEditing, setIsEditing] = useState(false);
  const [editVal, setEditVal] = useState(targetMalas.toString());

  const progressPct = Math.min(100, Math.round((todayCount / targetCount) * 100));
  const isTargetAchieved = todayCount >= targetCount;

  const handleSaveTarget = () => {
    const parsed = parseInt(editVal, 10);
    if (!isNaN(parsed) && parsed > 0) {
      setTargetMalas(parsed);
    }
    setIsEditing(false);
  };

  return (
    <div className="w-full max-w-md theme-card rounded-2xl p-5 mt-4">
      {/* Target Title & Controls */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-theme-muted text-theme-accent-text">
            <Target className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-semibold text-sm text-theme-text">
              {t.dailyTarget}
            </h3>
            <p className="text-xs text-theme-text-muted">
              {todayMalas} / {targetMalas} {t.targetMalas} ({todayCount.toLocaleString()} / {targetCount.toLocaleString()} counts)
            </p>
          </div>
        </div>

        {/* Edit Target Button */}
        {isEditing ? (
          <div className="flex items-center gap-1">
            <input
              type="number"
              min="1"
              max="5000"
              value={editVal}
              onChange={(e) => setEditVal(e.target.value)}
              className="w-16 px-2 py-1 text-xs rounded-lg theme-input"
            />
            <button
              type="button"
              onClick={handleSaveTarget}
              aria-label="Save target"
              className="p-1.5 rounded-lg theme-btn-primary"
            >
              <Check className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => {
              setEditVal(targetMalas.toString());
              setIsEditing(true);
            }}
            className="p-2 rounded-lg text-theme-text-muted hover:text-theme-text hover:bg-theme-muted transition-colors"
            title="Edit Daily Target"
            aria-label="Edit Daily Target"
          >
            <Edit3 className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-theme-bar-track rounded-full h-3.5 overflow-hidden p-0.5 mb-2 relative">
        <div
          className={`h-full rounded-full transition-all duration-300 ${
            isTargetAchieved ? 'bg-gradient-to-r from-emerald-600 to-green-700' : ''
          }`}
          style={{
            width: `${progressPct}%`,
            ...(isTargetAchieved
              ? {}
              : {
                  backgroundImage: 'linear-gradient(to right, var(--color-bar-to), var(--color-bar-from))',
                }),
          }}
        />
      </div>

      <div className="flex justify-between items-center text-xs font-medium text-theme-text-secondary mb-4">
        <span>{progressPct}% Completed</span>
        {isTargetAchieved ? (
          <span className="text-theme-success-text font-bold flex items-center gap-1">
            🚩 {t.targetReached}
          </span>
        ) : (
          <span>{Math.max(0, targetCount - todayCount).toLocaleString()} more to goal</span>
        )}
      </div>

      {/* Streaks Banner */}
      <div className="grid grid-cols-2 gap-2 pt-3 border-t border-theme-border-subtle text-xs">
        <div
          onClick={() => onNavigate?.('history')}
          className={`flex items-center gap-2 bg-theme-subtle p-2.5 rounded-xl border border-theme-border-subtle transition-all ${
            onNavigate ? 'cursor-pointer hover:border-theme-primary hover:scale-[1.01]' : ''
          }`}
          title="Click to view daily streak history in audit log"
        >
          <Flame className="w-4 h-4 text-theme-accent-text shrink-0" />
          <div>
            <span className="text-theme-text-muted block text-[10px]">{t.dayStreak}</span>
            <span className="font-bold text-theme-text">{currentStreak} Days</span>
          </div>
        </div>

        <div
          onClick={() => onNavigate?.('history')}
          className={`flex items-center gap-2 bg-theme-subtle p-2.5 rounded-xl border border-theme-border-subtle transition-all ${
            onNavigate ? 'cursor-pointer hover:border-theme-primary hover:scale-[1.01]' : ''
          }`}
          title="Click to view longest streak history in audit log"
        >
          <Trophy className="w-4 h-4 text-amber-600 shrink-0" />
          <div>
            <span className="text-theme-text-muted block text-[10px]">{t.longestStreak}</span>
            <span className="font-bold text-theme-text">{longestStreak} Days</span>
          </div>
        </div>
      </div>
    </div>
  );
};
