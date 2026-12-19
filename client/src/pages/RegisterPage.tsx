import React, { useState } from 'react';
import { Mail, Lock, User, Eye, EyeOff, UserPlus, CheckCircle2, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

interface RegisterPageProps {
  onNavigate: (page: string, params?: any) => void;
}

export const RegisterPage: React.FC<RegisterPageProps> = ({ onNavigate }) => {
  const { register } = useAuth();
  const { t } = useLanguage();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Password strength check
  const isLengthValid = password.length >= 8;
  const hasLetter = /[a-zA-Z]/.test(password);
  const hasNumber = /[0-9]/.test(password);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!fullName || fullName.trim().length < 2) {
      setError('Please enter your full name (minimum 2 characters).');
      return;
    }

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please provide a valid email address.');
      return;
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match. Please re-enter.');
      return;
    }

    setLoading(true);
    try {
      const res = await register(fullName, email, password, confirmPassword);
      // Navigate to verification screen with prefilled email and OTP details
      onNavigate('verify-email', {
        email: res.email,
        message: res.message,
        simulated: res.simulated,
        devOtp: res.devOtp,
      });
    } catch (err: any) {
      setError(err.message || 'Registration failed. Please try again.');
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
            {t.register}
          </h2>
          <p className="text-xs text-theme-text-muted mt-1">
            Join the Shri Ram Naam Jap platform to sync your counts across devices
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-theme-danger-bg border border-theme-danger-border text-theme-danger-text text-xs font-medium flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {/* Full Name */}
          <div>
            <label className="block text-xs font-semibold text-theme-text-secondary mb-1">
              {t.fullName}
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-theme-text-muted absolute left-3.5 top-3" />
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Ramesh Patel"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl theme-input text-sm"
              />
            </div>
          </div>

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
                placeholder="ramesh@example.com"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl theme-input text-sm"
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="block text-xs font-semibold text-theme-text-secondary mb-1">
              {t.password}
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-theme-text-muted absolute left-3.5 top-3" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 8 characters"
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

          {/* Confirm Password */}
          <div>
            <label className="block text-xs font-semibold text-theme-text-secondary mb-1">
              {t.confirmPassword}
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-theme-text-muted absolute left-3.5 top-3" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter password"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl theme-input text-sm"
              />
            </div>
          </div>

          {/* Password Strength Indicator */}
          <div className="flex items-center gap-4 text-[11px] text-theme-text-muted pt-1">
            <span className={isLengthValid ? 'text-theme-success-text font-semibold' : ''}>
              ✓ 8+ chars
            </span>
            <span className={hasLetter ? 'text-theme-success-text font-semibold' : ''}>
              ✓ letters
            </span>
            <span className={hasNumber ? 'text-theme-success-text font-semibold' : ''}>
              ✓ numbers
            </span>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 px-4 rounded-xl theme-btn-primary font-bold text-sm active:scale-95 transition-all flex items-center justify-center gap-2 mt-4"
          >
            {loading ? (
              <span>Creating Account...</span>
            ) : (
              <>
                <UserPlus className="w-4 h-4" />
                <span>{t.register}</span>
              </>
            )}
          </button>
        </form>

        {/* Login Link */}
        <div className="mt-6 pt-5 border-t border-theme-border-subtle text-center">
          <p className="text-xs text-theme-text-muted">
            Already have an account?{' '}
            <button
              type="button"
              onClick={() => onNavigate('login')}
              className="font-bold text-theme-accent-text hover:underline"
            >
              {t.login}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};
