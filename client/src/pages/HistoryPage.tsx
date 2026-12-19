import React from 'react';
import { History, Smartphone, Trophy, Flame, RefreshCw, Award, Sparkles } from 'lucide-react';
import { useJap } from '../context/JapContext';
import { useLanguage } from '../context/LanguageContext';
import { MonthlyJapChart } from '../components/MonthlyJapChart';
import { CroreGoalProgress } from '../components/CroreGoalProgress';
import { JapHistoryTimeline } from '../components/JapHistoryTimeline';

export const HistoryPage: React.FC = () => {
  const {
    sessions,
    lifetimeCount,
    totalMalas,
    currentStreak,
    longestStreak,
    syncNow,
    syncState,
  } = useJap();
  const { t } = useLanguage();

  return (
    <div className="w-full max-w-2xl mx-auto pb-24 sm:pb-12 animate-fade-in">
      {/* Title Header */}
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="font-heading font-bold text-2xl text-theme-text flex items-center gap-2">
            <History className="w-6 h-6 text-theme-accent-text" />
            <span>{t.history}</span>
          </h2>
          <p className="text-xs text-theme-text-muted mt-1">
            Complete daily audit log, interactive graphs, and 1 Crore Mahayajna tracking
          </p>
        </div>
        <button
          type="button"
          onClick={() => syncNow()}
          className="p-2.5 rounded-xl border border-theme-border bg-theme-surface text-theme-text-secondary hover:bg-theme-muted transition-all flex items-center gap-1.5 text-xs font-semibold shadow-theme-sm cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5 text-theme-accent-text" />
          <span>{t.syncNow}</span>
        </button>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        <div className="theme-card rounded-2xl p-3.5 text-center">
          <span className="text-[11px] text-theme-text-muted flex items-center justify-center gap-1 mb-0.5">
            <Award className="w-3.5 h-3.5 text-theme-accent-text" />
            <span>{t.lifetimeCount}</span>
          </span>
          <span className="font-heading text-xl font-bold text-theme-accent-text">
            {lifetimeCount.toLocaleString()}
          </span>
        </div>

        <div className="theme-card rounded-2xl p-3.5 text-center">
          <span className="text-[11px] text-theme-text-muted flex items-center justify-center gap-1 mb-0.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
            <span>{t.totalMalas}</span>
          </span>
          <span className="font-heading text-xl font-bold text-theme-text">
            {totalMalas.toLocaleString()} 📿
          </span>
        </div>

        <div className="theme-card rounded-2xl p-3.5 text-center">
          <span className="text-[11px] text-theme-text-muted flex items-center justify-center gap-1 mb-0.5">
            <Flame className="w-3.5 h-3.5 text-theme-accent-text" />
            <span>{t.dayStreak}</span>
          </span>
          <span className="font-heading text-xl font-bold text-theme-accent-text flex items-center justify-center gap-1">
            {currentStreak} d
          </span>
        </div>

        <div className="theme-card rounded-2xl p-3.5 text-center">
          <span className="text-[11px] text-theme-text-muted flex items-center justify-center gap-1 mb-0.5">
            <Trophy className="w-3.5 h-3.5 text-amber-600" />
            <span>{t.longestStreak}</span>
          </span>
          <span className="font-heading text-xl font-bold text-theme-text flex items-center justify-center gap-1">
            {longestStreak} d
          </span>
        </div>
      </div>

      {/* 1. 1 Crore Ram Naam Mahayajna Goal Tracker */}
      <CroreGoalProgress currentCount={lifetimeCount} />

      {/* 2. Interactive Monthly & Yearly Graphs */}
      <MonthlyJapChart currentLifetime={lifetimeCount} />

      {/* 3. Granular Date and Time Chanting Audit Timeline with Search & Filters */}
      <div className="mb-6">
        <JapHistoryTimeline
          currentLifetime={lifetimeCount}
          onSync={syncNow}
          syncState={syncState}
        />
      </div>

      {/* 4. Cross-Device Chanting Sessions List */}
      <div className="theme-card rounded-3xl p-5">
        <h3 className="font-bold text-sm text-theme-text mb-3 flex items-center gap-2">
          <Smartphone className="w-4 h-4 text-theme-accent-text" />
          <span>Cross-Device Chanting Sessions</span>
        </h3>
        {sessions.length > 0 ? (
          <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
            {sessions.map((sess, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between text-xs p-2.5 rounded-xl bg-theme-subtle border border-theme-border-subtle"
              >
                <div>
                  <span className="font-medium text-theme-text">
                    {sess.deviceName || 'Web Client'}
                  </span>
                  <span className="text-[10px] text-theme-text-muted block">
                    {new Date(sess.startTime).toLocaleString()}
                  </span>
                </div>
                <span className="font-bold text-theme-accent-text font-mono">
                  +{sess.count.toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-theme-text-muted italic">
            Cross-device sessions automatically register here when you chant from multiple devices signed into your account.
          </p>
        )}
      </div>
    </div>
  );
};
