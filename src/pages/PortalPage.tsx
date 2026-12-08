import { useCallback, useEffect, useState } from 'react';
import { Building2, LogOut, Mail, Phone, Plus, ShieldCheck, UserCheck } from 'lucide-react';
import {
  CascadeWaveItem,
  ClipCurtain,
  DirectionalGlide,
  PerspectiveFlipCard,
} from '../components/EurekaAnimations';
import { useAuth } from '../context/AuthContext';
import type { InquiryRecord } from '../types';

interface PortalPageProps {
  onNavigate: (path: string) => void;
  onOpenCollab: (topic?: string) => void;
}

export function PortalPage({ onNavigate, onOpenCollab }: PortalPageProps) {
  const { isAuthenticated, user, token, logout } = useAuth();
  const [inquiries, setInquiries] = useState<InquiryRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const loadInquiries = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/inquiries', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (!res.ok) {
        setError('Unable to load your collaboration inquiries.');
      } else {
        const data = (await res.json()) as { inquiries: InquiryRecord[] };
        setInquiries(data.inquiries);
      }
    } catch {
      setError('Network error while loading inquiries.');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (isAuthenticated) {
      loadInquiries();
    }
  }, [isAuthenticated, loadInquiries]);

  if (!isAuthenticated || !user) {
    return (
      <div className="min-h-screen bg-[#F7F8FC] pt-32 pb-20 px-5 sm:px-8 flex items-center justify-center">
        <PerspectiveFlipCard className="max-w-md w-full">
          <div className="rounded-2xl bg-white border border-[#0B0F26]/10 p-8 text-center shadow-lg">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#5F37D7] to-[#447FE7] text-white flex items-center justify-center mx-auto mb-5">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h1 className="font-display font-bold text-2xl text-[#0B0F26] mb-2">
              Authentication Required
            </h1>
            <p className="text-sm text-[#525B7A] mb-6">
              Please sign in or create an account to access the protected MindLyft AI workspace.
            </p>
            <div className="flex justify-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('/login')}
                className="btn-shimmer px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#5F37D7] to-[#447FE7] cursor-pointer"
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/register')}
                className="px-5 py-2.5 rounded-xl text-sm font-semibold text-[#0B0F26] border border-[#0B0F26]/15 hover:bg-[#F7F8FC] cursor-pointer"
              >
                Register
              </button>
            </div>
          </div>
        </PerspectiveFlipCard>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F8FC] pt-28 pb-20">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-8">
        <ClipCurtain direction="diagonal">
          <div className="rounded-2xl bg-[#080B1A] text-white p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-xl">
            <div>
              <div className="text-xs font-semibold text-[#447FE7] mb-1">
                Authenticated Client &amp; Collaborator Portal
              </div>
              <h1 className="font-display font-bold text-3xl text-white">
                Welcome, {user.fullName}
              </h1>
              <p className="text-sm text-white/75 mt-1">
                {user.userType}
                {user.organisation ? ` · ${user.organisation}` : ''}
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onOpenCollab('Portal Project Inquiry')}
                className="btn-shimmer inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#5F37D7] to-[#447FE7] cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                New Project Inquiry
              </button>
              <button
                type="button"
                onClick={async () => {
                  await logout();
                  onNavigate('/');
                }}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white border border-white/25 hover:bg-white/10 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </div>
          </div>
        </ClipCurtain>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Profile Card */}
          <DirectionalGlide from="left" delay={0.08} className="lg:col-span-4 h-fit">
            <div className="rounded-2xl bg-white border border-[#0B0F26]/10 p-6">
            <h2 className="font-display font-bold text-lg text-[#0B0F26] mb-5">
              Account Profile
            </h2>
            <div className="space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <UserCheck className="w-4 h-4 text-[#5F37D7] mt-1 shrink-0" />
                <div>
                  <div className="text-xs text-[#525B7A]">Account Type</div>
                  <div className="font-semibold text-[#0B0F26]">{user.userType}</div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-[#447FE7] mt-1 shrink-0" />
                <div>
                  <div className="text-xs text-[#525B7A]">Email Address</div>
                  <div className="font-semibold text-[#0B0F26]">{user.email}</div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-[#5F37D7] mt-1 shrink-0" />
                <div>
                  <div className="text-xs text-[#525B7A]">Mobile Number</div>
                  <div className="font-semibold text-[#0B0F26]">{user.mobile}</div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Building2 className="w-4 h-4 text-[#447FE7] mt-1 shrink-0" />
                <div>
                  <div className="text-xs text-[#525B7A]">Organisation</div>
                  <div className="font-semibold text-[#0B0F26]">
                    {user.organisation || 'Not specified'}
                  </div>
                </div>
              </div>
            </div>
            </div>
          </DirectionalGlide>

          {/* Inquiries List */}
          <DirectionalGlide from="right" delay={0.12} className="lg:col-span-8">
            <div className="rounded-2xl bg-white border border-[#0B0F26]/10 p-6">
              <div className="flex items-center justify-between mb-5">
                <h2 className="font-display font-bold text-lg text-[#0B0F26]">
                  Submitted Collaboration Inquiries
                </h2>
                <button
                  type="button"
                  onClick={loadInquiries}
                  className="text-xs font-semibold text-[#5F37D7] hover:text-[#447FE7] cursor-pointer"
                >
                  Refresh
                </button>
              </div>

              {error && (
                <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs text-red-700 mb-4">
                  {error}
                </div>
              )}

              {loading ? (
                <p className="text-sm text-[#525B7A]">Loading your inquiries...</p>
              ) : inquiries.length === 0 ? (
                <div className="rounded-xl bg-[#F7F8FC] border border-[#0B0F26]/10 p-8 text-center">
                  <p className="text-sm text-[#525B7A] mb-4">
                    You have not submitted any project inquiries yet.
                  </p>
                  <button
                    type="button"
                    onClick={() => onOpenCollab('Start a Project')}
                    className="btn-shimmer px-4 py-2 rounded-lg text-xs font-semibold text-white bg-gradient-to-r from-[#5F37D7] to-[#447FE7] cursor-pointer"
                  >
                    Start a Project
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {inquiries.map((inq, idx) => (
                    <CascadeWaveItem key={inq.id} index={idx}>
                      <div className="rounded-xl bg-[#F7F8FC] border border-[#0B0F26]/10 p-5 hover:border-[#5F37D7]/35 hover:bg-white transition-colors">
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                          <span className="font-display font-bold text-base text-[#0B0F26]">
                            {inq.topic}
                          </span>
                          <span className="text-xs font-semibold text-[#5F37D7]">
                            {inq.status} · {inq.createdAt}
                          </span>
                        </div>
                        <p className="text-xs text-[#525B7A] mb-2">
                          {[inq.name, inq.email, inq.mobile, inq.organisation]
                            .filter(Boolean)
                            .join(' · ')}
                        </p>
                        <p className="text-sm text-[#525B7A] leading-relaxed">{inq.message}</p>
                      </div>
                    </CascadeWaveItem>
                  ))}
                </div>
              )}
            </div>
          </DirectionalGlide>
        </div>
      </div>
    </div>
  );
}
