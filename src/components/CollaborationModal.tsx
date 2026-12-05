import React, { useEffect, useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface CollaborationModalProps {
  open: boolean;
  defaultTopic?: string;
  onClose: () => void;
}

export function CollaborationModal({ open, defaultTopic = 'Start a Project', onClose }: CollaborationModalProps) {
  const { user, token } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [organisation, setOrganisation] = useState('');
  const [topic, setTopic] = useState(defaultTopic);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    if (open) {
      setTopic(defaultTopic);
      setError('');
      setSuccessMessage('');
      if (user) {
        setName(user.fullName);
        setEmail(user.email);
        setOrganisation(user.organisation || '');
      }
    }
  }, [open, defaultTopic, user]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers,
        body: JSON.stringify({ name, email, organisation, topic, message }),
      });

      const data = (await res.json()) as { error?: string; message?: string };
      if (!res.ok) {
        setError(data.error || 'Could not submit inquiry. Please verify your details.');
      } else {
        setSuccessMessage(
          data.message || 'Your inquiry has been received. We will reply within two working days.'
        );
        setMessage('');
      }
    } catch {
      setError('Network error while submitting your request. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#080B1A]/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="collab-modal-title"
    >
      <div className="relative w-full max-w-lg rounded-2xl bg-white border border-[#0B0F26]/10 shadow-2xl p-6 sm:p-8 text-[#0B0F26]">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close collaboration form"
          className="absolute top-4 right-4 p-2 rounded-lg text-[#525B7A] hover:text-[#0B0F26] hover:bg-[#F7F8FC] transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="mb-6">
          <div className="text-xs font-semibold text-[#5F37D7] mb-1">MindLyft AI Collaboration</div>
          <h2 id="collab-modal-title" className="text-2xl font-display font-bold text-[#0B0F26]">
            Let&apos;s Build the Future Together
          </h2>
          <p className="text-sm text-[#525B7A] mt-1">
            Share your project goals, product inquiry, or R&amp;D collaboration brief.
          </p>
        </div>

        {successMessage ? (
          <div className="rounded-xl bg-[#F7F8FC] border border-[#447FE7]/30 p-5 text-center space-y-3">
            <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#5F37D7] to-[#447FE7] text-white flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h3 className="font-display font-bold text-lg text-[#0B0F26]">Inquiry Received</h3>
            <p className="text-sm text-[#525B7A]">{successMessage}</p>
            <button
              type="button"
              onClick={onClose}
              className="mt-2 px-5 py-2.5 rounded-lg text-sm font-semibold text-white bg-gradient-to-r from-[#5F37D7] to-[#447FE7] cursor-pointer"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="rounded-lg bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-medium text-red-700">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#0B0F26] mb-1.5">Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your full name"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#0B0F26]/15 text-sm focus:outline-none focus:border-[#5F37D7]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0B0F26] mb-1.5">Email Address</label>
                <input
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
                <label className="block text-xs font-semibold text-[#0B0F26] mb-1.5">
                  Organisation (Optional)
                </label>
                <input
                  type="text"
                  value={organisation}
                  onChange={(e) => setOrganisation(e.target.value)}
                  placeholder="Company or Institution"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#0B0F26]/15 text-sm focus:outline-none focus:border-[#5F37D7]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0B0F26] mb-1.5">Inquiry Focus</label>
                <select
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#0B0F26]/15 text-sm bg-white focus:outline-none focus:border-[#5F37D7]"
                >
                  <option value="Start a Project">Start a Project</option>
                  <option value="AI & Machine Learning">AI &amp; Machine Learning</option>
                  <option value="Robotics & Drones">Robotics &amp; Drones</option>
                  <option value="Enterprise Software / Mobile">Enterprise Software / Mobile</option>
                  <option value="R&D Collaboration">R&amp;D Collaboration</option>
                  <option value="Product Early Access (EMELLOS / Suite)">
                    Product Early Access (EMELLOS / Suite)
                  </option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0B0F26] mb-1.5">
                Project or Collaboration Brief
              </label>
              <textarea
                required
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us about your objectives, timeline, or technical goals..."
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#0B0F26]/15 text-sm focus:outline-none focus:border-[#5F37D7] resize-none"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-lg text-sm font-semibold text-[#525B7A] hover:bg-[#F7F8FC] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2.5 rounded-lg text-sm font-semibold text-white bg-gradient-to-r from-[#5F37D7] to-[#447FE7] hover:brightness-105 transition-all disabled:opacity-60 cursor-pointer"
              >
                {submitting ? 'Submitting...' : 'Submit Inquiry'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
