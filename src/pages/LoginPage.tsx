import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Eye, EyeOff, LockKeyhole } from 'lucide-react';
import { ClipCurtain, DirectionalGlide, PerspectiveFlipCard } from '../components/EurekaAnimations';
import { useAuth } from '../context/AuthContext';
import type { AuthenticatedUser } from '../types';

interface LoginPageProps {
  onNavigate: (path: string) => void;
}

export function LoginPage({ onNavigate }: LoginPageProps) {
  const { setSession } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotStatus, setForgotStatus] = useState('');
  const [forgotSubmitting, setForgotSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, rememberMe }),
      });

      const data = (await res.json()) as {
        error?: string;
        token?: string;
        user?: AuthenticatedUser;
      };

      if (!res.ok || !data.token || !data.user) {
        setError(data.error || 'Invalid credentials. Please try again.');
      } else {
        setSession(data.token, data.user);
        onNavigate('/portal');
      }
    } catch {
      setError('Unable to reach server. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setForgotSubmitting(true);
    setForgotStatus('');
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: forgotEmail }),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      setForgotStatus(
        data.message ||
          data.error ||
          'If an account matches that email address, recovery instructions have been queued.'
      );
    } catch {
      setForgotStatus('Network error while requesting password reset.');
    } finally {
      setForgotSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#070A19] pt-28 pb-20 px-5 sm:px-8 flex items-center justify-center relative overflow-hidden">
      <div
        aria-hidden="true"
        className="absolute top-12 left-1/4 w-96 h-96 rounded-full blur-3xl opacity-25 pointer-events-none"
        style={{ background: 'radial-gradient(circle, #5F37D7 0%, #447FE7 50%, transparent 75%)' }}
      />
      <PerspectiveFlipCard className="w-full max-w-4xl relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 rounded-3xl overflow-hidden border border-white/15 bg-white shadow-2xl">
          {/* Brand Side */}
          <ClipCurtain
            direction="left"
            className="lg:col-span-5 bg-gradient-to-br from-[#5F37D7] to-[#447FE7] p-8 sm:p-10 text-white flex flex-col justify-between"
          >
            <div>
              <div className="w-11 h-11 rounded-xl bg-white/15 flex items-center justify-center mb-6">
                <LockKeyhole className="w-5 h-5 text-white" />
              </div>
              <h1 className="font-display font-extrabold text-3xl leading-tight mb-4">
                Welcome Back to MindLyft AI
              </h1>
              <p className="text-sm text-white/85 leading-relaxed">
                Sign in to access your authenticated workspace, view submitted project inquiries, and
                manage collaboration requests.
              </p>
            </div>
            <div className="mt-8 pt-6 border-t border-white/20 text-xs text-white/85">
              Protected by server-verified Bearer sessions and scrypt credential verification.
            </div>
          </ClipCurtain>

          {/* Form Side */}
          <DirectionalGlide from="right" delay={0.08} className="lg:col-span-7 p-8 sm:p-10 text-[#0B0F26]">
          {!forgotOpen ? (
            <>
              <div className="mb-6">
                <h2 className="font-display font-bold text-2xl text-[#0B0F26]">Login</h2>
                <p className="text-sm text-[#525B7A] mt-1">
                  Enter your email address and password to continue.
                </p>
              </div>

              {error && (
                <div
                  role="alert"
                  className="mb-5 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs font-medium text-red-700"
                >
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="login-email"
                    className="block text-xs font-semibold text-[#0B0F26] mb-1.5"
                  >
                    Email Address
                  </label>
                  <input
                    id="login-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.com"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#0B0F26]/15 text-sm focus:outline-none focus:border-[#5F37D7]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="login-password"
                    className="block text-xs font-semibold text-[#0B0F26] mb-1.5"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="login-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full pl-3.5 pr-10 py-2.5 rounded-lg border border-[#0B0F26]/15 text-sm focus:outline-none focus:border-[#5F37D7]"
                    />
                    <button
                      type="button"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#525B7A] hover:text-[#0B0F26] cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <label className="inline-flex items-center gap-2 text-xs text-[#525B7A] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="rounded border-[#0B0F26]/25 text-[#5F37D7] focus:ring-[#5F37D7]"
                    />
                    <span>Remember Me</span>
                  </label>

                  <button
                    type="button"
                    onClick={() => {
                      setForgotEmail(email);
                      setForgotStatus('');
                      setForgotOpen(true);
                    }}
                    className="text-xs font-semibold text-[#5F37D7] hover:text-[#447FE7] cursor-pointer"
                  >
                    Forgot Password?
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full mt-2 inline-flex items-center justify-center gap-2 py-3 px-5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#5F37D7] to-[#447FE7] hover:brightness-105 transition-all disabled:opacity-60 cursor-pointer"
                >
                  {submitting ? 'Signing In...' : 'Login'}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>

              <p className="mt-6 text-center text-sm text-[#525B7A]">
                New to MindLyft AI?{' '}
                <button
                  type="button"
                  onClick={() => onNavigate('/register')}
                  className="font-semibold text-[#5F37D7] hover:text-[#447FE7] cursor-pointer"
                >
                  Register
                </button>
              </p>
            </>
          ) : (
            <div>
              <h2 className="font-display font-bold text-2xl text-[#0B0F26] mb-2">
                Reset Password
              </h2>
              <p className="text-sm text-[#525B7A] mb-6">
                Enter the email address associated with your MindLyft AI account.
              </p>

              {forgotStatus && (
                <div className="mb-5 rounded-xl bg-[#F7F8FC] border border-[#447FE7]/35 px-4 py-3 text-xs text-[#0B0F26] flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#447FE7] shrink-0 mt-0.5" />
                  <span>{forgotStatus}</span>
                </div>
              )}

              <form onSubmit={handleForgotSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="forgot-email"
                    className="block text-xs font-semibold text-[#0B0F26] mb-1.5"
                  >
                    Email Address
                  </label>
                  <input
                    id="forgot-email"
                    type="email"
                    required
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    placeholder="name@company.com"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#0B0F26]/15 text-sm focus:outline-none focus:border-[#5F37D7]"
                  />
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="submit"
                    disabled={forgotSubmitting}
                    className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#5F37D7] to-[#447FE7] cursor-pointer"
                  >
                    {forgotSubmitting ? 'Sending...' : 'Send Recovery Link'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setForgotOpen(false)}
                    className="px-4 py-2.5 rounded-xl text-sm font-semibold text-[#525B7A] hover:bg-[#F7F8FC] cursor-pointer"
                  >
                    Back to Login
                  </button>
                </div>
              </form>
            </div>
          )}
          </DirectionalGlide>
        </div>
      </PerspectiveFlipCard>
    </div>
  );
}
