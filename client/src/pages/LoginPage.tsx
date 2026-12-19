import React, { useState } from 'react';
import { Mail, Lock, Eye, EyeOff, LogIn, CloudOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { api } from '../services/api';

interface LoginPageProps {
  onNavigate: (page: string, params?: any) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onNavigate }) => {
  const { login } = useAuth();
  const { t } = useLanguage();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email || !password) {
      setError('Please fill in both email and password.');
      return;
    }

    setLoading(true);
    try {
      await login(email, password);
      onNavigate('home');
    } catch (err: any) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto pt-4 pb-24 sm:pb-8">
      <div className="theme-card rounded-3xl p-6 sm:p-8 shadow-theme-lg">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="w-12 h-12 mx-auto rounded-2xl theme-btn-primary flex items-center justify-center font-sacred text-2xl font-bold mb-3">
            राम
          </div>
          <h2 className="font-heading font-bold text-2xl text-theme-text">
            {t.login}
          </h2>
          <p className="text-xs text-theme-text-muted mt-1">
            Sign in to sync your Ram Naam Jap across all your devices
          </p>
        </div>

        {!api.isCloudBackendAvailable() && (
          <div className="mb-4 p-3 rounded-xl bg-theme-warning-bg border border-theme-warning-border text-theme-warning-text text-xs flex items-start gap-2">
            <CloudOff className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              <strong>Static Hosting Mode:</strong> GitHub Pages hosts the frontend only. Use the Jap Counter, History, and Charts in <strong>Guest / Offline Mode</strong> with local IndexedDB persistence, or connect a backend via <code>VITE_API_URL</code>.
            </span>
          </div>
        )}

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-theme-danger-bg border border-theme-danger-border text-theme-danger-text text-xs font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Email */}
          <div>
            <label className="block text-xs font-semibold text-theme-text-secondary mb-1">
              {t.email}
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-theme-text-muted absolute left-3.5 top-3" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your.email@example.com"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl theme-input text-sm"
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-semibold text-theme-text-secondary">
                {t.password}
              </label>
              <button
                type="button"
                onClick={() => onNavigate('forgot-password')}
                className="text-xs text-theme-accent-text hover:underline"
              >
                {t.forgotPassword}
              </button>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-theme-text-muted absolute left-3.5 top-3" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-10 py-2.5 rounded-xl theme-input text-sm"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3.5 top-3 text-theme-text-muted hover:text-theme-text"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 px-4 rounded-xl theme-btn-primary font-bold text-sm active:scale-95 transition-all flex items-center justify-center gap-2 mt-2"
          >
            {loading ? (
              <span>Signing in...</span>
            ) : (
              <>
                <LogIn className="w-4 h-4" />
                <span>{t.login}</span>
              </>
            )}
          </button>
        </form>

        {/* Register Footer Link */}
        <div className="mt-6 pt-5 border-t border-theme-border-subtle text-center">
          <p className="text-xs text-theme-text-muted">
            Don't have an account yet?{' '}
            <button
              type="button"
              onClick={() => onNavigate('register')}
              className="font-bold text-theme-accent-text hover:underline"
            >
              {t.register}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};
