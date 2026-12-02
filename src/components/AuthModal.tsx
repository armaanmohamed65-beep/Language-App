import React, { useState } from 'react';
import { X, Mail, Lock, User as UserIcon, AlertCircle, CheckCircle2 } from 'lucide-react';
import {
  resetUserPassword,
  signInWithApple,
  signInWithEmail,
  signInWithGoogle,
  signUpWithEmail,
} from '../firebase/firestoreService';
import { LingoraLogo } from './LingoraLogo';

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  onAuthenticated: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ open, onClose, onAuthenticated }) => {
  const [mode, setMode] = useState<'signin' | 'signup' | 'reset'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');

  if (!open) return null;

  const formatAuthError = (err: unknown): string => {
    const raw = err instanceof Error ? err.message : String(err);
    if (raw.includes('auth/operation-not-allowed')) {
      return 'This sign-in provider is not yet enabled in Firebase Console > Authentication > Sign-in method. Please use Google Sign-In or enable Email/Apple provider in Firebase Console.';
    }
    if (raw.includes('auth/popup-closed-by-user')) {
      return 'Sign-in popup was closed before completing.';
    }
    if (raw.includes('auth/invalid-credential')) {
      return 'Email or password did not match an existing account.';
    }
    return raw;
  };

  const handleGoogle = async () => {
    setLoading(true);
    setErrorMsg('');
    setInfoMsg('');
    try {
      await signInWithGoogle();
      onAuthenticated();
      onClose();
    } catch (err) {
      setErrorMsg(formatAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleApple = async () => {
    setLoading(true);
    setErrorMsg('');
    setInfoMsg('');
    try {
      await signInWithApple();
      onAuthenticated();
      onClose();
    } catch (err) {
      setErrorMsg(formatAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');
    if (!email.trim()) {
      setErrorMsg('Please enter your email address.');
      return;
    }
    setLoading(true);
    try {
      if (mode === 'reset') {
        await resetUserPassword(email);
        setInfoMsg('Password recovery email sent. Check your inbox.');
      } else if (mode === 'signup') {
        if (password.length < 6) {
          setErrorMsg('Password must be at least 6 characters.');
          setLoading(false);
          return;
        }
        await signUpWithEmail(email, password, displayName || 'LINGORA Learner');
        setInfoMsg('Account created! Please verify your email address if prompted.');
        onAuthenticated();
        onClose();
      } else {
        await signInWithEmail(email, password);
        onAuthenticated();
        onClose();
      }
    } catch (err) {
      setErrorMsg(formatAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      className="fixed inset-0 z-50 bg-[#101E32]/70 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div className="max-w-md w-full bg-white dark:bg-[#182940] text-[#101E32] dark:text-[#F8F7F0] rounded-2xl border border-[#101E32]/15 dark:border-[#F8F7F0]/15 p-6 space-y-5 shadow-2xl">
        <div className="flex items-center justify-between">
          <LingoraLogo />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sign in dialog"
            className="p-2 rounded-lg hover:bg-[#101E32]/5 dark:hover:bg-[#F8F7F0]/10 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div>
          <h2 id="auth-modal-title" className="font-display text-2xl font-bold">
            {mode === 'signin'
              ? 'Sign in to LINGORA'
              : mode === 'signup'
              ? 'Create your LINGORA account'
              : 'Recover your password'}
          </h2>
          <p className="text-xs text-[#29394B] dark:text-[#B6C2CF] mt-1">
            Sync CEFR progress, vocabulary, streaks, and subscriptions across devices.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            disabled={loading}
            onClick={handleGoogle}
            className="px-4 py-2.5 rounded-xl border border-[#101E32]/20 dark:border-[#F8F7F0]/20 text-xs font-semibold hover:bg-[#101E32]/5 dark:hover:bg-[#F8F7F0]/10 transition whitespace-nowrap"
          >
            Continue with Google
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={handleApple}
            className="px-4 py-2.5 rounded-xl border border-[#101E32]/20 dark:border-[#F8F7F0]/20 text-xs font-semibold hover:bg-[#101E32]/5 dark:hover:bg-[#F8F7F0]/10 transition whitespace-nowrap"
          >
            Continue with Apple
          </button>
        </div>

        <div className="flex items-center gap-3 text-xs text-[#29394B] dark:text-[#B6C2CF]">
          <span className="h-px flex-1 bg-[#101E32]/10 dark:bg-[#F8F7F0]/10" />
          <span>or with email</span>
          <span className="h-px flex-1 bg-[#101E32]/10 dark:bg-[#F8F7F0]/10" />
        </div>

        <form onSubmit={handleEmailSubmit} className="space-y-3">
          {mode === 'signup' && (
            <div>
              <label htmlFor="auth-name" className="block text-xs font-medium mb-1">
                Full Name
              </label>
              <div className="relative">
                <UserIcon className="w-4 h-4 absolute left-3 top-3 text-[#29394B]/60 dark:text-[#B6C2CF]/60" />
                <input
                  id="auth-name"
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Armaan Mohamed"
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-[#101E32]/15 dark:border-[#F8F7F0]/15 bg-[#F8F7F0] dark:bg-[#101E32] text-sm"
                />
              </div>
            </div>
          )}

          <div>
            <label htmlFor="auth-email" className="block text-xs font-medium mb-1">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 absolute left-3 top-3 text-[#29394B]/60 dark:text-[#B6C2CF]/60" />
              <input
                id="auth-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-[#101E32]/15 dark:border-[#F8F7F0]/15 bg-[#F8F7F0] dark:bg-[#101E32] text-sm"
              />
            </div>
          </div>

          {mode !== 'reset' && (
            <div>
              <label htmlFor="auth-password" className="block text-xs font-medium mb-1">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3 top-3 text-[#29394B]/60 dark:text-[#B6C2CF]/60" />
                <input
                  id="auth-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-[#101E32]/15 dark:border-[#F8F7F0]/15 bg-[#F8F7F0] dark:bg-[#101E32] text-sm"
                />
              </div>
            </div>
          )}

          {errorMsg && (
            <div className="flex items-start gap-2 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-700 dark:text-red-300">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {infoMsg && (
            <div className="flex items-start gap-2 p-3 rounded-xl bg-[#39B9A7]/15 border border-[#39B9A7]/40 text-xs text-[#101E32] dark:text-[#F8F7F0]">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#39B9A7]" />
              <span>{infoMsg}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-xl bg-[#B8F36A] text-[#101E32] font-semibold text-sm hover:brightness-95 transition disabled:opacity-60"
          >
            {loading
              ? 'Please wait...'
              : mode === 'signin'
              ? 'Sign In'
              : mode === 'signup'
              ? 'Create Account'
              : 'Send Recovery Link'}
          </button>
        </form>

        <div className="flex items-center justify-between text-xs text-[#29394B] dark:text-[#B6C2CF] pt-1">
          {mode === 'signin' ? (
            <>
              <button type="button" onClick={() => setMode('signup')} className="hover:underline font-medium">
                Need an account? Sign up
              </button>
              <button type="button" onClick={() => setMode('reset')} className="hover:underline">
                Forgot password?
              </button>
            </>
          ) : (
            <button type="button" onClick={() => setMode('signin')} className="hover:underline font-medium">
              Back to Sign In
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
