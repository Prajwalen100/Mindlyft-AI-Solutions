import React, { useState } from 'react';
import { ArrowRight, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { ClipCurtain, DirectionalGlide, PerspectiveFlipCard } from '../components/EurekaAnimations';
import { useAuth } from '../context/AuthContext';
import type { AuthenticatedUser } from '../types';

interface RegisterPageProps {
  onNavigate: (path: string) => void;
}

const USER_TYPES = [
  'Enterprise Client',
  'Startup / Founder',
  'Research Collaborator',
  'Academic Partner',
  'Developer / Engineer',
];

export function RegisterPage({ onNavigate }: RegisterPageProps) {
  const { setSession } = useAuth();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [organisation, setOrganisation] = useState('');
  const [userType, setUserType] = useState(USER_TYPES[0]);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Password and Confirm Password must match.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName,
          email,
          mobile,
          organisation,
          userType,
          password,
          confirmPassword,
        }),
      });

      const data = (await res.json()) as {
        error?: string;
        token?: string;
        user?: AuthenticatedUser;
      };

      if (!res.ok || !data.token || !data.user) {
        setError(data.error || 'Registration failed. Please check your details.');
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

  return (
    <div className="min-h-screen bg-[#070A19] pt-28 pb-20 px-5 sm:px-8 flex items-center justify-center relative overflow-hidden">
      <div
        aria-hidden="true"
        className="absolute bottom-10 right-1/4 w-96 h-96 rounded-full blur-3xl opacity-25 pointer-events-none"
        style={{ background: 'radial-gradient(circle, #447FE7 0%, #5F37D7 50%, transparent 75%)' }}
      />
      <PerspectiveFlipCard tiltDirection="right" className="w-full max-w-5xl relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 rounded-3xl overflow-hidden border border-white/15 bg-white shadow-2xl">
          {/* Left Brand Panel */}
          <ClipCurtain
            direction="left"
            className="lg:col-span-5 bg-gradient-to-br from-[#5F37D7] to-[#447FE7] p-8 sm:p-10 text-white flex flex-col justify-between"
          >
            <div>
              <div className="text-xs font-semibold text-white/80 mb-3">MindLyft AI Account</div>
              <h1 className="font-display font-extrabold text-3xl leading-tight mb-4">
                Create Your MindLyft AI Portal Account
              </h1>
              <p className="text-sm text-white/85 leading-relaxed">
                Register to manage project collaborations, request product early access across
                EMELLOS and upcoming enterprise suites, and connect with our R&amp;D teams.
              </p>
            </div>

            <div className="mt-10 pt-6 border-t border-white/20 space-y-3 text-xs text-white/90">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>Passwords protected with cryptographic salted scrypt hashing</span>
              </div>
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>Authenticated portal access verified on the server</span>
              </div>
            </div>
          </ClipCurtain>

          {/* Right Form Panel */}
          <DirectionalGlide from="right" delay={0.08} className="lg:col-span-7 p-8 sm:p-10 text-[#0B0F26]">
          <div className="mb-6">
            <h2 className="font-display font-bold text-2xl text-[#0B0F26]">Register</h2>
            <p className="text-sm text-[#525B7A] mt-1">
              Complete the form below to create your account.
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
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="reg-name" className="block text-xs font-semibold text-[#0B0F26] mb-1.5">
                  Full Name
                </label>
                <input
                  id="reg-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#0B0F26]/15 text-sm focus:outline-none focus:border-[#5F37D7]"
                />
              </div>
              <div>
                <label htmlFor="reg-email" className="block text-xs font-semibold text-[#0B0F26] mb-1.5">
                  Email Address
                </label>
                <input
                  id="reg-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#0B0F26]/15 text-sm focus:outline-none focus:border-[#5F37D7]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="reg-mobile" className="block text-xs font-semibold text-[#0B0F26] mb-1.5">
                  Mobile Number
                </label>
                <input
                  id="reg-mobile"
                  type="tel"
                  required
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#0B0F26]/15 text-sm focus:outline-none focus:border-[#5F37D7]"
                />
              </div>
              <div>
                <label htmlFor="reg-org" className="block text-xs font-semibold text-[#0B0F26] mb-1.5">
                  Organisation (Optional)
                </label>
                <input
                  id="reg-org"
                  type="text"
                  value={organisation}
                  onChange={(e) => setOrganisation(e.target.value)}
                  placeholder="Company or Institution"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#0B0F26]/15 text-sm focus:outline-none focus:border-[#5F37D7]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="reg-type" className="block text-xs font-semibold text-[#0B0F26] mb-1.5">
                User Type
              </label>
              <select
                id="reg-type"
                value={userType}
                onChange={(e) => setUserType(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#0B0F26]/15 text-sm bg-white focus:outline-none focus:border-[#5F37D7]"
              >
                {USER_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="reg-pass" className="block text-xs font-semibold text-[#0B0F26] mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="reg-pass"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={8}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 8 characters"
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

              <div>
                <label htmlFor="reg-cpass" className="block text-xs font-semibold text-[#0B0F26] mb-1.5">
                  Confirm Password
                </label>
                <div className="relative">
                  <input
                    id="reg-cpass"
                    type={showConfirmPassword ? 'text' : 'password'}
                    required
                    minLength={8}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repeat password"
                    className="w-full pl-3.5 pr-10 py-2.5 rounded-lg border border-[#0B0F26]/15 text-sm focus:outline-none focus:border-[#5F37D7]"
                  />
                  <button
                    type="button"
                    aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                    onClick={() => setShowConfirmPassword((v) => !v)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#525B7A] hover:text-[#0B0F26] cursor-pointer"
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full mt-2 inline-flex items-center justify-center gap-2 py-3 px-5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#5F37D7] to-[#447FE7] hover:brightness-105 transition-all disabled:opacity-60 cursor-pointer"
            >
              {submitting ? 'Creating Account...' : 'Create Account'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-[#525B7A]">
            Already have an account?{' '}
            <button
              type="button"
              onClick={() => onNavigate('/login')}
              className="font-semibold text-[#5F37D7] hover:text-[#447FE7] cursor-pointer"
            >
              Login
            </button>
          </p>
          </DirectionalGlide>
        </div>
      </PerspectiveFlipCard>
    </div>
  );
}
