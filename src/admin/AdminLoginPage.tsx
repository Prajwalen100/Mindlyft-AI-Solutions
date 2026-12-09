import React, { useState } from 'react';
import { ArrowLeft, Eye, EyeOff, LockKeyhole, ShieldCheck } from 'lucide-react';
import { adminLogin } from './adminApi';
import type { AdminUserProfile } from '../types/cms';

interface AdminLoginPageProps {
  onSuccess: (admin: AdminUserProfile) => void;
  onNavigate: (path: string) => void;
}

export function AdminLoginPage({ onSuccess, onNavigate }: AdminLoginPageProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const { admin } = await adminLogin(email, password);
      onSuccess(admin);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F6FC] text-[#171133] flex items-center justify-center px-5 py-12 relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 w-[620px] h-[420px] rounded-full blur-3xl opacity-30"
        style={{
          background:
            'radial-gradient(circle, rgba(90,59,140,0.65) 0%, rgba(139,124,199,0.3) 55%, transparent 80%)',
        }}
      />

      <div className="relative z-10 w-full max-w-md rounded-3xl bg-white border border-[#DCD5F0] p-8 shadow-2xl shadow-[#5A3B8C]/15">
        <button
          type="button"
          onClick={() => onNavigate('/')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#433A63] hover:text-[#171133] mb-6 cursor-pointer transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Public Website</span>
        </button>

        <div className="flex items-center gap-3 mb-6">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#5A3B8C] to-[#8B7CC7] flex items-center justify-center shadow-lg shadow-[#5A3B8C]/15">
            <LockKeyhole className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="font-display font-extrabold text-xl text-[#171133]">
              MindLyft AI CMS
            </h1>
            <p className="text-xs text-[#5A3B8C]">Super Admin &amp; Content Console</p>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-4 rounded-xl bg-red-500/15 border border-red-500/40 px-4 py-3 text-xs text-red-700"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="admin-email" className="block text-xs font-semibold text-[#433A63] mb-1.5">
              Admin Email
            </label>
            <input
              id="admin-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@mindlyftai.com"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F6FC] border border-[#DCD5F0] text-sm text-[#171133] placeholder:text-[#958CB8] focus:outline-none focus:border-[#7C63BA]"
            />
          </div>

          <div>
            <label htmlFor="admin-password" className="block text-xs font-semibold text-[#433A63] mb-1.5">
              Password
            </label>
            <div className="relative">
              <input
                id="admin-password"
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter admin password"
                className="w-full pl-3.5 pr-10 py-2.5 rounded-xl bg-[#F8F6FC] border border-[#DCD5F0] text-sm text-[#171133] placeholder:text-[#958CB8] focus:outline-none focus:border-[#7C63BA]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#625985] hover:text-[#171133] cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#5A3B8C] to-[#8B7CC7] hover:brightness-110 shadow-lg shadow-[#5A3B8C]/15 transition-all disabled:opacity-60 cursor-pointer"
          >
            {submitting ? 'Signing In...' : 'Sign In to Admin Panel'}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-[#E2DCF3] text-[11px] text-[#625985] space-y-1.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-[#433A63] font-medium">
              <ShieldCheck className="w-3.5 h-3.5 text-[#5A3B8C]" />
              <span>Seeded Super Admin Credentials</span>
            </div>
            <button
              type="button"
              onClick={() => {
                setEmail('admin@mindlyftai.com');
                setPassword('MindLyft@2026!');
                setError('');
              }}
              className="text-[11px] font-semibold text-[#433A63] hover:text-[#171133] underline cursor-pointer"
            >
              Fill Credentials
            </button>
          </div>
          <div>Email: <code className="text-[#433A63]">admin@mindlyftai.com</code></div>
          <div>Password: <code className="text-[#433A63]">MindLyft@2026!</code></div>
        </div>
      </div>
    </div>
  );
}
