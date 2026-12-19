import React, { useState } from 'react';
import {
  User,
  Mail,
  CheckCircle2,
  AlertTriangle,
  Calendar,
  Target,
  Globe,
  Palette,
  Cloud,
  Lock,
  Download,
  Upload,
  Trash2,
  LogOut,
  X,
  RefreshCw,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import { useJap } from '../context/JapContext';
import { api } from '../services/api';
import { Theme } from '../types/shared';

interface ProfilePageProps {
  onNavigate: (page: string) => void;
}

export const ProfilePage: React.FC<ProfilePageProps> = ({ onNavigate }) => {
  const { user, isVerified, logout, changePassword, deleteAccount } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const { theme, setTheme } = useTheme();
  const {
    targetMalas,
    setTargetMalas,
    syncState,
    lastSyncedAt,
    syncNow,
    applyImportedState,
    lifetimeCount,
  } = useJap();

  // Modals & form state
  const [showChangePass, setShowChangePass] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [passMsg, setPassMsg] = useState<string | null>(null);
  const [passErr, setPassErr] = useState<string | null>(null);
  const [passLoading, setPassLoading] = useState(false);

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deletePass, setDeletePass] = useState('');
  const [deleteErr, setDeleteErr] = useState<string | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const [exportLoading, setExportLoading] = useState(false);
  const [importLoading, setImportLoading] = useState(false);
  const [importStatus, setImportStatus] = useState<string | null>(null);
  const [smtpInfo, setSmtpInfo] = useState<any>(null);

  React.useEffect(() => {
    api.getSmtpStatus().then(setSmtpInfo).catch(() => {});
  }, []);

  if (!user) {
    return (
      <div className="w-full max-w-md mx-auto pt-8 text-center">
        <p className="text-sm text-theme-text-muted mb-4">Please log in to view your profile.</p>
        <button
          type="button"
          onClick={() => onNavigate('login')}
          className="px-6 py-2 rounded-xl theme-btn-primary font-bold text-sm"
        >
          {t.login}
        </button>
      </div>
    );
  }

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPassErr(null);
    setPassMsg(null);
    setPassLoading(true);
    try {
      const msg = await changePassword(currentPassword, newPassword);
      setPassMsg(msg);
      setCurrentPassword('');
      setNewPassword('');
      setTimeout(() => setShowChangePass(false), 1500);
    } catch (err: any) {
      setPassErr(err.message || 'Failed to update password.');
    } finally {
      setPassLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (!deletePass) {
      setDeleteErr('Please enter your password to confirm account deletion.');
      return;
    }
    setDeleteErr(null);
    setDeleteLoading(true);
    try {
      await deleteAccount(deletePass);
      onNavigate('home');
    } catch (err: any) {
      setDeleteErr(err.message || 'Incorrect password. Account deletion aborted.');
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleExportData = async () => {
    setExportLoading(true);
    try {
      const data = await api.exportData();

      // Download JSON backup
      const jsonBlob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const jsonUrl = URL.createObjectURL(jsonBlob);
      const jsonLink = document.createElement('a');
      jsonLink.href = jsonUrl;
      jsonLink.download = `ramjap_backup_${new Date().toISOString().slice(0, 10)}.json`;
      jsonLink.click();
      URL.revokeObjectURL(jsonUrl);

      // Also download legacy compatible .txt file if available
      if (data.legacyBackupFormat) {
        setTimeout(() => {
          const txtBlob = new Blob([data.legacyBackupFormat], { type: 'text/plain' });
          const txtUrl = URL.createObjectURL(txtBlob);
          const txtLink = document.createElement('a');
          txtLink.href = txtUrl;
          txtLink.download = `ramjap_backup_${new Date().toISOString().slice(0, 10)}.txt`;
          txtLink.click();
          URL.revokeObjectURL(txtUrl);
        }, 300);
      }
    } catch (err: any) {
      alert('Failed to export data: ' + err.message);
    } finally {
      setExportLoading(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImportLoading(true);
    setImportStatus(null);
    const reader = new FileReader();

    reader.onload = async (event) => {
      try {
        const text = event.target?.result as string;
        let res;

        if (text.includes('~#@@#~')) {
          // Legacy format
          res = await api.importData({ legacyString: text });
        } else {
          // Standard JSON format
          res = await api.importData({ jsonString: text });
        }

        applyImportedState(res);
        setImportStatus(res.message);
      } catch (err: any) {
        setImportStatus('Error: ' + (err.message || 'Failed to parse backup'));
      } finally {
        setImportLoading(false);
      }
    };

    reader.readAsText(file);
  };

  return (
    <div className="w-full max-w-xl mx-auto pb-24 sm:pb-8">
      {/* Profile Header Card */}
      <div className="theme-card rounded-3xl p-6 mb-6">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl theme-btn-primary font-heading font-extrabold text-2xl flex items-center justify-center">
              {user.fullName.charAt(0).toUpperCase()}
            </div>
            <div>
              <h2 className="font-heading font-bold text-xl text-theme-text">
                {user.fullName}
              </h2>
              <div className="flex items-center gap-2 mt-1 flex-wrap">
                <span className="text-xs text-theme-text-muted flex items-center gap-1">
                  <Mail className="w-3.5 h-3.5" />
                  {user.email}
                </span>
                {isVerified ? (
                  <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-theme-success-bg border border-theme-success-border text-theme-success-text">
                    <CheckCircle2 className="w-3 h-3" /> Verified
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => onNavigate('verify-email')}
                    className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-theme-warning-bg border border-theme-warning-border text-theme-warning-text hover:underline"
                  >
                    Verify Email
                  </button>
                )}
              </div>
              <span className="text-[11px] text-theme-text-muted mt-1 block">
                Joined: {new Date(user.createdAt).toLocaleDateString()}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              logout();
              onNavigate('home');
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-theme-danger-border bg-theme-danger-bg text-theme-danger-text hover:bg-theme-danger-hover text-xs font-semibold transition-all active:scale-95 shadow-theme-sm"
            title={t.logout}
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>{t.logout}</span>
          </button>
        </div>
      </div>

      {/* Account Settings List */}
      <div className="space-y-4">
        {/* Cloud Sync Status */}
        <div className="theme-card rounded-2xl p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-theme-muted text-theme-accent-text">
              <Cloud className="w-5 h-5" />
            </div>
            <div>
              <span className="font-semibold text-xs text-theme-text block">
                Cloud Sync Status: <span className="capitalize font-bold text-theme-accent-text">{syncState}</span>
              </span>
              <span className="text-[11px] text-theme-text-muted">
                {lastSyncedAt ? `${t.lastSynced}: ${new Date(lastSyncedAt).toLocaleString()}` : 'Connected to cloud'}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => syncNow()}
            className="px-3 py-1.5 rounded-xl border border-theme-border text-xs font-semibold text-theme-accent-text hover:bg-theme-muted flex items-center gap-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>{t.syncNow}</span>
          </button>
        </div>

        {/* Daily Target Setting */}
        <div className="theme-card rounded-2xl p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-theme-muted text-theme-accent-text">
              <Target className="w-5 h-5" />
            </div>
            <div>
              <span className="font-semibold text-xs text-theme-text block">
                {t.dailyTarget}
              </span>
              <span className="text-[11px] text-theme-text-muted">
                {targetMalas} malas ({targetMalas * 108} Ram Naam)
              </span>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setTargetMalas(Math.max(1, targetMalas - 10))}
              className="w-8 h-8 rounded-lg bg-theme-muted hover:bg-theme-hover text-theme-text font-bold"
            >
              -
            </button>
            <span className="w-12 text-center text-xs font-bold font-mono text-theme-text">{targetMalas}</span>
            <button
              type="button"
              onClick={() => setTargetMalas(targetMalas + 10)}
              className="w-8 h-8 rounded-lg bg-theme-muted hover:bg-theme-hover text-theme-text font-bold"
            >
              +
            </button>
          </div>
        </div>

        {/* Language Preference */}
        <div className="theme-card rounded-2xl p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-theme-info-bg text-theme-info-text">
              <Globe className="w-5 h-5" />
            </div>
            <div>
              <span className="font-semibold text-xs text-theme-text block">
                {t.language}
              </span>
              <span className="text-[11px] text-theme-text-muted">
                {language === 'en' ? 'English' : language === 'gu' ? 'ગુજરાતી' : 'हिन्दी'}
              </span>
            </div>
          </div>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value as any)}
            className="px-3 py-1.5 rounded-xl theme-input text-xs font-semibold"
          >
            <option value="en">English</option>
            <option value="gu">ગુજરાતી</option>
            <option value="hi">हिन्दी</option>
          </select>
        </div>

        {/* Theme Preference (light / saffron / dark) */}
        <div className="theme-card rounded-2xl p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-theme-muted text-theme-accent-text">
              <Palette className="w-5 h-5" />
            </div>
            <div>
              <span className="font-semibold text-xs text-theme-text block">
                {t.theme}
              </span>
              <span className="text-[11px] text-theme-text-muted">
                {theme === 'light' ? t.lightTheme : theme === 'saffron' ? t.saffronTheme : t.darkTheme}
              </span>
            </div>
          </div>
          <select
            aria-label={t.theme}
            value={theme}
            onChange={(e) => setTheme(e.target.value as Theme)}
            className="px-3 py-1.5 rounded-xl theme-input text-xs font-semibold"
          >
            <option value="light">{t.lightTheme}</option>
            <option value="saffron">{t.saffronTheme}</option>
            <option value="dark">{t.darkTheme}</option>
          </select>
        </div>

        {/* Change Password */}
        <div className="theme-card rounded-2xl p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-theme-purple-bg text-theme-purple-text">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <span className="font-semibold text-xs text-theme-text block">
                  {t.changePassword}
                </span>
                <span className="text-[11px] text-theme-text-muted">
                  Update your authentication credentials
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowChangePass(!showChangePass)}
              className="px-3 py-1.5 rounded-xl border border-theme-border text-xs font-semibold text-theme-text hover:bg-theme-muted"
            >
              {showChangePass ? 'Close' : 'Change'}
            </button>
          </div>

          {showChangePass && (
            <form onSubmit={handleChangePassword} className="mt-4 pt-4 border-t border-theme-border-subtle space-y-3">
              {passMsg && (
                <div className="p-2.5 rounded-lg bg-theme-success-bg border border-theme-success-border text-theme-success-text text-xs font-medium">
                  {passMsg}
                </div>
              )}
              {passErr && (
                <div className="p-2.5 rounded-lg bg-theme-danger-bg border border-theme-danger-border text-theme-danger-text text-xs font-medium">
                  {passErr}
                </div>
              )}
              <div>
                <label className="block text-[11px] font-semibold text-theme-text-secondary mb-1">
                  {t.currentPassword}
                </label>
                <input
                  type="password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl theme-input text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-theme-text-secondary mb-1">
                  {t.newPassword}
                </label>
                <input
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  className="w-full px-3 py-2 rounded-xl theme-input text-xs"
                />
              </div>
              <button
                type="submit"
                disabled={passLoading}
                className="w-full py-2 rounded-xl theme-btn-primary font-bold text-xs transition-all"
              >
                {passLoading ? 'Updating Password...' : 'Save New Password'}
              </button>
            </form>
          )}
        </div>

        {/* Email & SMTP Diagnostics */}
        <div className="theme-card rounded-2xl p-4">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-theme-muted text-theme-accent-text">
                <Mail className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-semibold text-xs text-theme-text block">
                    Email Delivery & SMTP Service
                  </span>
                  {smtpInfo && (
                    <span
                      className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                        smtpInfo.status.isConfigured
                          ? 'bg-theme-success-bg border border-theme-success-border text-theme-success-text'
                          : 'bg-theme-warning-bg border border-theme-warning-border text-theme-warning-text'
                      }`}
                    >
                      {smtpInfo.status.isConfigured ? 'Live SMTP Active' : 'Dev Simulator Mode'}
                    </span>
                  )}
                </div>
                <span className="text-[11px] text-theme-text-muted">
                  Verify your SMTP setup or dispatch a live test OTP
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={async () => {
                try {
                  const res = await api.testSmtp(user.email);
                  alert(res.message);
                } catch (e: any) {
                  alert(e.message || 'SMTP test failed');
                }
              }}
              className="px-3 py-1.5 rounded-xl border border-theme-border bg-theme-muted text-theme-accent-text text-xs font-semibold hover:bg-theme-hover flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Mail className="w-3.5 h-3.5" />
              <span>Test Email</span>
            </button>
          </div>
          <p className="text-[11px] text-theme-text-muted">
            To receive live OTPs directly in Gmail, configure <code className="bg-theme-muted px-1 py-0.5 rounded text-theme-accent-text font-mono">SMTP_USER</code> and your 16-character Google App Password in <code className="bg-theme-muted px-1 py-0.5 rounded text-theme-accent-text font-mono">backend/.env</code>.
          </p>
        </div>

        {/* Data Backup & Restore */}
        <div className="theme-card rounded-2xl p-4">
          <h4 className="font-semibold text-xs text-theme-text mb-2">
            Data Portability & Backup
          </h4>
          <p className="text-[11px] text-theme-text-muted mb-4">
            Export all your cloud records or import from an existing backup (supports modern JSON and your legacy .txt backup).
          </p>

          {importStatus && (
            <div className="mb-3 p-2.5 rounded-lg bg-theme-muted text-theme-accent-text text-xs font-medium">
              {importStatus}
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={handleExportData}
              disabled={exportLoading}
              className="py-2.5 px-3 rounded-xl border border-theme-border bg-theme-subtle hover:bg-theme-muted text-theme-accent-text text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{exportLoading ? 'Exporting...' : 'Export Backup'}</span>
            </button>

            <label className="py-2.5 px-3 rounded-xl border border-theme-border bg-theme-subtle hover:bg-theme-muted text-theme-text-secondary text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors">
              <Upload className="w-3.5 h-3.5" />
              <span>{importLoading ? 'Importing...' : 'Restore File'}</span>
              <input
                type="file"
                accept=".json,.txt,.bk"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
          </div>
        </div>

        {/* Log Out Option */}
        <div className="theme-card rounded-2xl p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-theme-danger-bg text-theme-danger-text">
              <LogOut className="w-5 h-5" />
            </div>
            <div>
              <span className="font-semibold text-xs text-theme-text block">
                {t.logout}
              </span>
              <span className="text-[11px] text-theme-text-muted">
                Safely sign out of your account on this device
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              logout();
              onNavigate('home');
            }}
            className="px-4 py-2 rounded-xl border border-theme-danger-border bg-theme-danger-bg text-theme-danger-text text-xs font-semibold hover:bg-theme-danger-hover flex items-center gap-1.5 transition-all active:scale-95 shadow-theme-sm"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>{t.logout}</span>
          </button>
        </div>

        {/* Delete Account */}
        <div className="bg-theme-danger-bg border border-theme-danger-border rounded-2xl p-4 shadow-theme-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-theme-danger-hover text-theme-danger-text">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <span className="font-bold text-xs text-theme-danger-text block">
                  {t.deleteAccount}
                </span>
                <span className="text-[11px] text-theme-danger-text opacity-90">
                  Permanently erase your account, sessions, and cloud data
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowDeleteModal(true)}
              className="px-3.5 py-1.5 rounded-xl bg-red-600 text-white font-bold text-xs shadow hover:bg-red-700 transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete</span>
            </button>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-fade-in"
          style={{ backgroundColor: 'var(--color-overlay)' }}
        >
          <div className="theme-card border-theme-danger-border rounded-3xl p-6 max-w-md w-full shadow-theme-lg relative">
            <button
              type="button"
              onClick={() => setShowDeleteModal(false)}
              aria-label="Close"
              className="absolute top-4 right-4 p-1 rounded-full text-theme-text-muted hover:text-theme-text hover:bg-theme-muted"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 rounded-2xl bg-theme-danger-bg text-theme-danger-text">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-base text-theme-text">
                  {t.deleteAccount}
                </h3>
                <p className="text-xs text-theme-danger-text font-semibold">Irreversible Action</p>
              </div>
            </div>

            <p className="text-xs text-theme-text-secondary mb-4 leading-relaxed">
              {t.deleteWarning} To proceed, please enter your password below to confirm your identity.
            </p>

            {deleteErr && (
              <div className="mb-4 p-2.5 rounded-lg bg-theme-danger-bg border border-theme-danger-border text-theme-danger-text text-xs font-medium">
                {deleteErr}
              </div>
            )}

            <input
              type="password"
              value={deletePass}
              onChange={(e) => setDeletePass(e.target.value)}
              placeholder="Enter your account password"
              className="w-full px-4 py-2.5 rounded-xl theme-input text-sm mb-4"
            />

            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleDeleteAccount}
                disabled={deleteLoading}
                className="flex-1 py-2.5 rounded-xl bg-red-600 text-white font-bold text-xs shadow hover:bg-red-700 transition-colors"
              >
                {deleteLoading ? 'Deleting Account...' : t.confirmDelete}
              </button>
              <button
                type="button"
                onClick={() => setShowDeleteModal(false)}
                className="px-4 py-2.5 rounded-xl border border-theme-border text-theme-text text-xs font-semibold hover:bg-theme-muted"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
