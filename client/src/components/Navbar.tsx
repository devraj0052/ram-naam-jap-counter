import React from 'react';
import { Volume2, VolumeX, Sun, Flame, Moon, LogIn, LogOut, Home, History, Sparkles } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import { useJap } from '../context/JapContext';
import { useAuth } from '../context/AuthContext';
import { SyncBadge } from './SyncBadge';

interface NavbarProps {
  onNavigate: (page: string) => void;
  currentPage: string;
}

export const Navbar: React.FC<NavbarProps> = ({ onNavigate, currentPage }) => {
  const { language, setLanguage, t } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const { soundEnabled, toggleSound } = useJap();
  const { isAuthenticated, user, logout } = useAuth();

  const themeMeta = {
    light: { label: 'Light', nextLabel: 'Saffron' },
    saffron: { label: 'Saffron', nextLabel: 'Dark' },
    dark: { label: 'Dark', nextLabel: 'Light' },
  }[theme];

  return (
    <header
      className="sticky top-0 z-40 backdrop-blur-md border-b border-theme-border transition-colors duration-200"
      style={{ backgroundColor: 'var(--color-nav-bg)' }}
    >
      <div className="max-w-5xl mx-auto px-2.5 sm:px-4 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-3">
        {/* Brand */}
        <div
          onClick={() => onNavigate('home')}
          className="flex items-center gap-2 sm:gap-2.5 cursor-pointer group min-w-0"
        >
          <div className="w-8 h-8 sm:w-10 sm:h-10 shrink-0 rounded-xl theme-btn-primary flex items-center justify-center font-sacred text-lg sm:text-2xl font-bold group-hover:scale-105 transition-transform">
            राम
          </div>
          <div className="min-w-0">
            <h1 className="font-heading font-bold text-sm sm:text-lg leading-tight text-theme-text truncate">
              {t.appTitle}
            </h1>
            <p className="hidden sm:block text-[11px] text-theme-accent-text font-sacred truncate">
              {t.ramMantra}
            </p>
          </div>
        </div>

        {/* Center Desktop & Tablet Navigation */}
        <nav className="hidden sm:flex items-center gap-1 bg-theme-muted p-1 rounded-xl border border-theme-border-subtle shadow-theme-sm">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              currentPage === 'home'
                ? 'theme-btn-primary'
                : 'text-theme-text-secondary hover:bg-theme-hover'
            }`}
          >
            <Home className="w-3.5 h-3.5" />
            <span>{t.home}</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('history')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              currentPage === 'history'
                ? 'theme-btn-primary'
                : 'text-theme-text-secondary hover:bg-theme-hover'
            }`}
          >
            <History className="w-3.5 h-3.5" />
            <span>{t.history}</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('darshan')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              currentPage === 'darshan'
                ? 'theme-btn-primary'
                : 'text-theme-text-secondary hover:bg-theme-hover'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{t.darshan}</span>
          </button>
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          {/* Cloud Sync Status Badge */}
          <SyncBadge />

          {/* Sound Toggle */}
          <button
            type="button"
            onClick={toggleSound}
            title={soundEnabled ? 'Mute Chimes' : 'Unmute Chimes'}
            aria-label={soundEnabled ? 'Mute Chimes' : 'Unmute Chimes'}
            className="p-1.5 sm:p-2 rounded-lg text-theme-text-secondary hover:bg-theme-muted transition-colors"
          >
            {soundEnabled ? (
              <Volume2 className="w-4 h-4 text-theme-accent-text" />
            ) : (
              <VolumeX className="w-4 h-4 text-theme-text-muted" />
            )}
          </button>

          {/* Language Switcher */}
          <div className="flex items-center bg-theme-muted border border-theme-border-subtle rounded-lg p-0.5 text-[11px] sm:text-xs font-medium">
            <button
              type="button"
              onClick={() => setLanguage('en')}
              className={`px-1.5 sm:px-2 py-1 rounded-md transition-all ${
                language === 'en'
                  ? 'bg-theme-surface text-theme-accent-text shadow-theme-sm font-bold'
                  : 'text-theme-text-secondary hover:text-theme-text'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLanguage('gu')}
              className={`px-1.5 sm:px-2 py-1 rounded-md transition-all ${
                language === 'gu'
                  ? 'bg-theme-surface text-theme-accent-text shadow-theme-sm font-bold'
                  : 'text-theme-text-secondary hover:text-theme-text'
              }`}
            >
              ગુજ
            </button>
            <button
              type="button"
              onClick={() => setLanguage('hi')}
              className={`px-1.5 sm:px-2 py-1 rounded-md transition-all ${
                language === 'hi'
                  ? 'bg-theme-surface text-theme-accent-text shadow-theme-sm font-bold'
                  : 'text-theme-text-secondary hover:text-theme-text'
              }`}
            >
              हिं
            </button>
          </div>

          {/* Theme Switcher (light -> saffron -> dark -> light) */}
          <button
            type="button"
            onClick={toggleTheme}
            data-testid="theme-toggle"
            title={`Current theme: ${themeMeta.label}. Switch to ${themeMeta.nextLabel} theme.`}
            aria-label={`Current theme: ${themeMeta.label}. Switch to ${themeMeta.nextLabel} theme.`}
            className="p-1.5 sm:p-2 rounded-lg border border-theme-border-subtle bg-theme-surface text-theme-accent-text hover:bg-theme-hover transition-colors shadow-theme-sm cursor-pointer"
          >
            {theme === 'light' ? (
              <Sun className="w-4 h-4" />
            ) : theme === 'saffron' ? (
              <Flame className="w-4 h-4" />
            ) : (
              <Moon className="w-4 h-4" />
            )}
          </button>

          {/* User / Profile Link & Logout */}
          {isAuthenticated ? (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onNavigate('profile')}
                title={user?.fullName || t.profile}
                className={`flex items-center gap-1.5 pl-2 pr-3 py-1.5 rounded-lg border text-xs font-semibold transition-all ${
                  currentPage === 'profile'
                    ? 'theme-btn-primary border-transparent'
                    : 'border-theme-border bg-theme-surface text-theme-text hover:bg-theme-muted'
                }`}
              >
                <div className="w-5 h-5 rounded-full bg-theme-muted text-theme-accent-text flex items-center justify-center font-bold text-[10px]">
                  {user?.fullName?.charAt(0).toUpperCase() || 'U'}
                </div>
                <span className="hidden md:inline truncate max-w-[80px]">{user?.fullName?.split(' ')[0]}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  logout();
                  if (currentPage === 'profile') {
                    onNavigate('home');
                  }
                }}
                title={t.logout}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-theme-danger-border bg-theme-danger-bg text-theme-danger-text hover:bg-theme-danger-hover text-xs font-semibold transition-all active:scale-95 shadow-theme-sm"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{t.logout}</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => onNavigate('login')}
              title={t.login}
              aria-label={t.login}
              className="flex items-center gap-1 theme-btn-primary text-xs font-semibold px-2 sm:px-3 py-1.5 rounded-lg active:scale-95"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t.login}</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
