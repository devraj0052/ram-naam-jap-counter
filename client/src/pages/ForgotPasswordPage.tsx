import React, { useState } from 'react';
import { Mail, KeyRound, ArrowRight, ArrowLeft, CheckCircle2, AlertCircle, Send } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

interface ForgotPasswordPageProps {
  onNavigate: (page: string, params?: any) => void;
}

export const ForgotPasswordPage: React.FC<ForgotPasswordPageProps> = ({ onNavigate }) => {
  const { forgotPassword } = useAuth();
  const { t } = useLanguage();

  const [email, setEmail] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setError('Please provide your registered email address.');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const msg = await forgotPassword(email);
      setMessage(msg);
      setTimeout(() => {
        onNavigate('reset-password', { email });
      }, 1500);
    } catch (err: any) {
      setError(err.message || 'Failed to request password reset.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto pt-4 pb-24 sm:pb-8">
      <div className="theme-card rounded-3xl p-6 sm:p-8 shadow-theme-lg">
        <button
          type="button"
          onClick={() => onNavigate('login')}
          className="flex items-center gap-1.5 text-xs font-semibold text-theme-text-muted hover:text-theme-text mb-4 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Login</span>
        </button>

        <div className="text-center mb-6">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-theme-muted flex items-center justify-center text-theme-accent-text mb-3">
            <KeyRound className="w-6 h-6" />
          </div>
          <h2 className="font-heading font-bold text-2xl text-theme-text">
            {t.forgotPassword}
          </h2>
          <p className="text-xs text-theme-text-muted mt-1">
            Enter your email to receive a secure password reset code
          </p>
        </div>

        {message && (
          <div className="mb-4 p-3 rounded-xl bg-theme-success-bg border border-theme-success-border text-theme-success-text text-xs font-medium flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{message}</span>
          </div>
        )}

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-theme-danger-bg border border-theme-danger-border text-theme-danger-text text-xs font-medium flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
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

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 px-4 rounded-xl theme-btn-primary font-bold text-sm active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            {loading ? (
              <span>Sending Reset Code...</span>
            ) : (
              <>
                <Send className="w-4 h-4" />
                <span>Send Reset Instructions</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};
