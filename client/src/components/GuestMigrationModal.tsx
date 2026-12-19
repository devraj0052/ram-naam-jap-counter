import React, { useState } from 'react';
import { AlertCircle, ArrowRight, CheckCircle2, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

export const GuestMigrationModal: React.FC = () => {
  const { guestCountToMigrate, confirmGuestMigration, dismissGuestMigration } = useAuth();
  const { t } = useLanguage();
  const [loading, setLoading] = useState(false);

  if (guestCountToMigrate <= 0) return null;

  const handleMerge = async () => {
    setLoading(true);
    try {
      await confirmGuestMigration();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-fade-in"
      style={{ backgroundColor: 'var(--color-overlay)' }}
    >
      <div className="theme-card rounded-3xl p-6 max-w-md w-full shadow-theme-lg relative">
        <button
          type="button"
          onClick={dismissGuestMigration}
          aria-label="Close"
          className="absolute top-4 right-4 p-1 rounded-full text-theme-text-muted hover:text-theme-text hover:bg-theme-muted transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="p-3 rounded-2xl bg-theme-muted text-theme-accent-text">
            <AlertCircle className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-heading font-bold text-lg text-theme-text">
              {t.guestMergeTitle}
            </h3>
            <p className="text-xs text-theme-text-muted">{t.guestMergeDesc}</p>
          </div>
        </div>

        {/* Data Preview Card */}
        <div className="bg-theme-subtle border border-theme-border-subtle rounded-2xl p-4 my-4 text-center">
          <span className="text-xs text-theme-text-muted block mb-1">
            Offline Guest Jap Count
          </span>
          <span className="font-heading text-3xl font-extrabold text-theme-accent-text">
            {guestCountToMigrate.toLocaleString()}
          </span>
          <span className="text-xs text-theme-text-muted block mt-1">
            (~{Math.floor(guestCountToMigrate / 108)} Malas)
          </span>
        </div>

        <p className="text-xs text-theme-text-secondary mb-6 leading-relaxed">
          Merging will safely sync these repetitions into your verified cloud account without duplicating or overwriting existing history.
        </p>

        {/* Action Buttons */}
        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={handleMerge}
            disabled={loading}
            className="w-full py-3 px-4 rounded-xl theme-btn-primary font-bold text-sm active:scale-95 transition-all flex items-center justify-center gap-2"
          >
            {loading ? (
              <span>Syncing to Cloud...</span>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4" />
                <span>{t.mergeData}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={dismissGuestMigration}
            className="w-full py-2.5 px-4 rounded-xl text-theme-text-secondary text-xs font-semibold hover:bg-theme-muted transition-colors"
          >
            {t.keepCloudOnly}
          </button>
        </div>
      </div>
    </div>
  );
};
