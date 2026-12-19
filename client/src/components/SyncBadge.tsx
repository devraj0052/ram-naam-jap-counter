import React from 'react';
import { Cloud, CloudOff, RefreshCw, UserCheck, AlertCircle, Clock } from 'lucide-react';
import { useJap } from '../context/JapContext';
import { useLanguage } from '../context/LanguageContext';
import { syncEngine } from '../services/syncEngine';

export const SyncBadge: React.FC = () => {
  const { syncState, syncNow, lastSyncedAt } = useJap();
  const { t } = useLanguage();
  const pendingCount = syncEngine.getSyncState().pendingCount;

  const getBadgeConfig = () => {
    switch (syncState) {
      case 'syncing':
        return {
          icon: <RefreshCw className="w-3.5 h-3.5 text-theme-warning-text animate-spin" />,
          label: t.syncing,
          bg: 'bg-theme-warning-bg border-theme-warning-border text-theme-warning-text',
        };
      case 'error':
        return {
          icon: <AlertCircle className="w-3.5 h-3.5 text-theme-danger-text" />,
          label: 'Sync Failed',
          bg: 'bg-theme-danger-bg border-theme-danger-border text-theme-danger-text',
        };
      case 'offline':
        return {
          icon: pendingCount > 0 ? <Clock className="w-3.5 h-3.5 text-theme-warning-text" /> : <CloudOff className="w-3.5 h-3.5 text-theme-text-muted" />,
          label: pendingCount > 0 ? `Pending Sync (${pendingCount})` : t.offline,
          bg: pendingCount > 0
            ? 'bg-theme-warning-bg border-theme-warning-border text-theme-warning-text'
            : 'bg-theme-muted border-theme-border text-theme-text-secondary',
        };
      case 'synced':
        if (pendingCount > 0) {
          return {
            icon: <Clock className="w-3.5 h-3.5 text-theme-warning-text" />,
            label: `Pending Sync (${pendingCount})`,
            bg: 'bg-theme-warning-bg border-theme-warning-border text-theme-warning-text',
          };
        }
        return {
          icon: <Cloud className="w-3.5 h-3.5 text-theme-success-text" />,
          label: t.synced,
          bg: 'bg-theme-success-bg border-theme-success-border text-theme-success-text',
        };
      case 'guest':
      default:
        return {
          icon: <UserCheck className="w-3.5 h-3.5 text-theme-accent-text" />,
          label: t.guestMode,
          bg: 'bg-theme-surface border-theme-border text-theme-accent-text',
        };
    }
  };

  const config = getBadgeConfig();

  return (
    <button
      type="button"
      onClick={() => syncNow()}
      title={lastSyncedAt ? `${t.lastSynced}: ${new Date(lastSyncedAt).toLocaleTimeString()}` : t.syncNow}
      className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border shadow-theme-sm transition-all hover:scale-105 active:scale-95 ${config.bg}`}
    >
      {config.icon}
      <span className="hidden sm:inline">{config.label}</span>
    </button>
  );
};
