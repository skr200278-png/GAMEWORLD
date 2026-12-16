import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, Mail, User } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export function AuthPage({ mode }: { mode: 'login' | 'register' }) {
  const { loginWithEmail, registerWithEmail, loginWithGoogle, resetPassword } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [forgotMode, setForgotMode] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);
    try {
      if (forgotMode) {
        await resetPassword(email);
        showToast('Password reset email sent. Check your inbox.', 'success');
        setForgotMode(false);
      } else if (mode === 'login') {
        await loginWithEmail(email, password);
        showToast('Signed in to GAMEWORLD.', 'success');
        navigate('/profile');
      } else {
        if (password.length < 6) {
          throw new Error('Password must be at least 6 characters.');
        }
        await registerWithEmail(email, password, displayName || 'Player');
        showToast('Account created! Please verify your email address via the link sent to your inbox.', 'success');
        navigate('/profile');
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Authentication failed.';
      setErrorMsg(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogle = async () => {
    setErrorMsg('');
    setSubmitting(true);
    try {
      await loginWithGoogle();
      showToast('Signed in with Google.', 'success');
      navigate('/profile');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Google sign-in failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const heading = forgotMode
    ? 'Reset Password'
    : mode === 'login'
    ? 'Sign In to GAMEWORLD'
    : 'Create Your Account';

  return (
    <>
      <SeoHead
        title={`${heading} – GAMEWORLD`}
        description="Sign in or register for a GAMEWORLD account to save favorite games and track recently played titles."
      />

      <div className="mx-auto flex max-w-md flex-col justify-center px-4 py-12 sm:px-6">
        <div className="rounded-2xl border border-slate-800/80 bg-[#0b1222] p-6 sm:p-8">
          <h1 className="font-display text-2xl font-bold text-white">{heading}</h1>
          <p className="mt-1.5 text-sm text-slate-400">
            {forgotMode
              ? 'Enter your email address and we will send a password reset link.'
              : mode === 'login'
              ? 'Access your favorites, play history, and profile.'
              : 'Save favorites and track your recently played games.'}
          </p>

          {errorMsg && (
            <div
              role="alert"
              className="mt-4 rounded-xl border border-red-500/35 bg-red-500/10 px-4 py-3 text-xs text-red-200"
            >
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {mode === 'register' && !forgotMode && (
              <div>
                <label htmlFor="auth-name" className="block text-xs font-medium text-slate-300">
                  Display Name
                </label>
                <div className="relative mt-1.5">
                  <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="auth-name"
                    type="text"
                    required
                    maxLength={80}
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Alex Mercer"
                    className="h-11 w-full rounded-xl border border-slate-800 bg-[#070b15] pl-10 pr-4 text-sm text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>
            )}

            <div>
              <label htmlFor="auth-email" className="block text-xs font-medium text-slate-300">
                Email Address
              </label>
              <div className="relative mt-1.5">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="auth-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="player@example.com"
                  className="h-11 w-full rounded-xl border border-slate-800 bg-[#070b15] pl-10 pr-4 text-sm text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
                />
              </div>
            </div>

            {!forgotMode && (
              <div>
                <div className="flex items-center justify-between">
                  <label htmlFor="auth-password" className="block text-xs font-medium text-slate-300">
                    Password
                  </label>
                  {mode === 'login' && (
                    <button
                      type="button"
                      onClick={() => {
                        setForgotMode(true);
                        setErrorMsg('');
                      }}
                      className="text-xs font-medium text-blue-400 hover:text-blue-300"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative mt-1.5">
                  <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="auth-password"
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    className="h-11 w-full rounded-xl border border-slate-800 bg-[#070b15] pl-10 pr-4 text-sm text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="h-11 w-full rounded-xl bg-blue-600 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-50 transition-colors"
            >
              {submitting
                ? 'Please wait...'
                : forgotMode
                ? 'Send Reset Link'
                : mode === 'login'
                ? 'Sign In'
                : 'Create Account'}
            </button>
          </form>

          {!forgotMode && (
            <>
              <div className="my-5 flex items-center gap-3">
                <div className="h-px flex-1 bg-slate-800" />
                <span className="text-xs text-slate-500">or</span>
                <div className="h-px flex-1 bg-slate-800" />
              </div>

              <button
                type="button"
                onClick={handleGoogle}
                disabled={submitting}
                className="flex h-11 w-full items-center justify-center gap-2.5 rounded-xl border border-slate-700 bg-[#0d1424] text-sm font-medium text-white hover:border-slate-500 disabled:opacity-50 transition-colors"
              >
                Continue with Google
              </button>
            </>
          )}

          <div className="mt-6 text-center text-xs text-slate-400">
            {forgotMode ? (
              <button
                type="button"
                onClick={() => setForgotMode(false)}
                className="font-medium text-blue-400 hover:text-blue-300"
              >
                Back to Sign In
              </button>
            ) : mode === 'login' ? (
              <>
                New to GAMEWORLD?{' '}
                <Link to="/register" className="font-medium text-blue-400 hover:text-blue-300">
                  Create an account
                </Link>
              </>
            ) : (
              <>
                Already have an account?{' '}
                <Link to="/login" className="font-medium text-blue-400 hover:text-blue-300">
                  Sign in
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
