import React, { useState } from 'react';
import { ArrowRight, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { DirectionalGlide, PerspectiveFlipCard } from '../components/EurekaAnimations';
import { useAuth } from '../context/AuthContext';
import type { AuthenticatedUser } from '../types';
import registerStudioImg from '../assets/images/auth_register_studio_1796466820241.jpg';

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
    <div className="min-h-screen bg-[#050816] pt-28 pb-20 px-5 sm:px-8 flex items-center justify-center relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.05]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.45) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.45) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />
      <div
        aria-hidden="true"
        className="absolute bottom-10 right-1/4 w-[440px] h-[440px] rounded-full blur-3xl opacity-25 pointer-events-none"
        style={{ background: 'radial-gradient(circle, #447FE7 0%, #5F37D7 50%, transparent 75%)' }}
      />

      <PerspectiveFlipCard tiltDirection="right" className="w-full max-w-5xl relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 rounded-3xl overflow-hidden border border-white/15 bg-white shadow-[0_32px_90px_-20px_rgba(95,55,215,0.45)]">
          {/* Left Visual Brand Panel */}
          <div className="lg:col-span-5 relative min-h-[340px] lg:min-h-full bg-[#080C22] text-white overflow-hidden flex flex-col justify-between p-8 sm:p-10">
            <img
              src={registerStudioImg}
              alt="MindLyft AI futuristic glass engineering and research atrium"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover object-center"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#050817] via-[#080E2B]/72 to-[#06091E]/60"
            />

            <div className="relative z-10 flex items-center gap-3">
              <img
                src="/assets/mindlyft-mark.png"
                alt="MindLyft AI logo"
                className="h-9 w-auto object-contain"
              />
              <div>
                <div className="font-display font-extrabold text-lg leading-none text-white">
                  MindLyft <span className="text-white">AI</span>
                </div>
                <div className="text-[10px] font-semibold tracking-[0.14em] uppercase text-[#98BAFF] mt-1">
                  AI &amp; IT Solution
                </div>
              </div>
            </div>

            <div className="relative z-10 my-auto py-8">
              <div className="text-xs font-semibold uppercase tracking-[0.14em] text-[#7DD3FC] mb-2.5">
                Partner &amp; Research Onboarding
              </div>
              <h1 className="font-display font-extrabold text-3xl leading-tight mb-3 text-white">
                Create Your MindLyft AI Account
              </h1>
              <p className="text-sm text-[#DCE4FF]/90 leading-relaxed">
                Register to manage project collaborations, explore product early access across
                EMELLOS and our enterprise suite, and connect directly with our R&amp;D labs.
              </p>
            </div>

            <div className="relative z-10 pt-5 border-t border-white/15 space-y-2.5 text-xs text-[#BFD3FF]">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-4 h-4 text-[#7DD3FC] shrink-0" />
                <span>Passwords protected with cryptographic salted scrypt hashing</span>
              </div>
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-4 h-4 text-[#7DD3FC] shrink-0" />
                <span>Authenticated portal workspace verified on the server</span>
              </div>
            </div>
          </div>

          {/* Right Form Panel */}
          <DirectionalGlide from="right" delay={0.08} className="lg:col-span-7 p-8 sm:p-10 text-[#0B0F26] bg-white">
            <div className="mb-6">
              <div className="text-xs font-semibold uppercase tracking-[0.14em] text-[#5F37D7] mb-1.5">
                Get Started
              </div>
              <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-[#0B0F26]">
                Register
              </h2>
              <p className="text-sm text-[#525B7A] mt-1">
                Complete the details below to create your MindLyft AI account.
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
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#0B0F26]/15 text-sm focus:outline-none focus:border-[#5F37D7] focus:ring-2 focus:ring-[#5F37D7]/15"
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
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#0B0F26]/15 text-sm focus:outline-none focus:border-[#5F37D7] focus:ring-2 focus:ring-[#5F37D7]/15"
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
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#0B0F26]/15 text-sm focus:outline-none focus:border-[#5F37D7] focus:ring-2 focus:ring-[#5F37D7]/15"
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
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#0B0F26]/15 text-sm focus:outline-none focus:border-[#5F37D7] focus:ring-2 focus:ring-[#5F37D7]/15"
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
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#0B0F26]/15 text-sm bg-white focus:outline-none focus:border-[#5F37D7] focus:ring-2 focus:ring-[#5F37D7]/15"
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
                      className="w-full pl-3.5 pr-10 py-2.5 rounded-xl border border-[#0B0F26]/15 text-sm focus:outline-none focus:border-[#5F37D7] focus:ring-2 focus:ring-[#5F37D7]/15"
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
                      className="w-full pl-3.5 pr-10 py-2.5 rounded-xl border border-[#0B0F26]/15 text-sm focus:outline-none focus:border-[#5F37D7] focus:ring-2 focus:ring-[#5F37D7]/15"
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
                className="btn-shimmer w-full mt-2 inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#6A3DE8] via-[#515AE4] to-[#2F84F6] shadow-[0_12px_28px_-8px_rgba(81,90,228,0.55)] hover:brightness-110 transition-all disabled:opacity-60 cursor-pointer"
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
