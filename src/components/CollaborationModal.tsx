import React, { useEffect, useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { FORMSPREE_ENDPOINT, submitFormspree } from '../lib/formspree';

interface CollaborationModalProps {
  open: boolean;
  defaultTopic?: string;
  onClose: () => void;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MOBILE_RE = /^[+\d][\d\s()-]{6,19}$/;
const INQUIRY_TOPICS = [
  'Start a Project',
  'AI & Machine Learning',
  'Robotics & Drones',
  'Enterprise Software / Mobile',
  'R&D Collaboration',
  'Product Early Access (EMELLOS / Suite)',
];
const FIELD_CLASS_NAME =
  'w-full rounded-xl border border-[#CBD0DC] bg-white px-4 py-3 text-sm text-[#0B0F26] placeholder:text-[#98A0B2] transition focus:border-[#5F37D7] focus:outline-none focus:ring-4 focus:ring-[#5F37D7]/10';
const LABEL_CLASS_NAME = 'mb-2 block text-sm font-semibold text-[#0B0F26]';

export function CollaborationModal({ open, defaultTopic = 'Start a Project', onClose }: CollaborationModalProps) {
  const { user, token } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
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
      setName(user?.fullName ?? '');
      setEmail(user?.email ?? '');
      setMobile(user?.mobile ?? '');
      setOrganisation(user?.organisation ?? '');
      setMessage('');
    }
  }, [open, defaultTopic, user]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const trimmedName = name.trim();
    const trimmedEmail = email.trim().toLowerCase();
    const trimmedMobile = mobile.trim();
    const trimmedOrganisation = organisation.trim();
    const trimmedTopic = topic.trim();
    const trimmedMessage = message.trim();

    if (trimmedName.length < 2 || trimmedName.length > 100) {
      setError('Please enter your full name.');
      return;
    }
    if (!EMAIL_RE.test(trimmedEmail) || trimmedEmail.length > 160) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!MOBILE_RE.test(trimmedMobile)) {
      setError('Please enter a valid mobile number.');
      return;
    }
    if (trimmedOrganisation.length > 160) {
      setError('Please keep your organisation name under 160 characters.');
      return;
    }
    if (!trimmedTopic || trimmedTopic.length > 120) {
      setError('Please select an inquiry focus.');
      return;
    }
    if (trimmedMessage.length < 10 || trimmedMessage.length > 2000) {
      setError('Please share a brief overview (at least 10 characters).');
      return;
    }

    setSubmitting(true);

    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      const portalSubmission = fetch('/api/inquiries', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          name: trimmedName,
          email: trimmedEmail,
          mobile: trimmedMobile,
          organisation: trimmedOrganisation,
          topic: trimmedTopic,
          message: trimmedMessage,
        }),
      }).then(async (res) => {
        const data = (await res.json()) as { error?: string; message?: string };
        if (!res.ok) {
          throw new Error(data.error || `Client portal save failed (HTTP ${res.status}).`);
        }
        return data;
      });

      const [emailResult, portalResult] = await Promise.allSettled([
        submitFormspree({
          name: trimmedName,
          email: trimmedEmail,
          _replyto: trimmedEmail,
          mobile: trimmedMobile,
          organisation: trimmedOrganisation,
          topic: trimmedTopic,
          message: trimmedMessage,
          _subject: `MindLyft AI inquiry: ${trimmedTopic}`,
        }),
        portalSubmission,
      ]);

      if (emailResult.status === 'fulfilled' && portalResult.status === 'fulfilled') {
        setSuccessMessage(
          portalResult.value.message ||
            'Your inquiry has been received. We will reply within two working days.'
        );
        setMessage('');
      } else if (emailResult.status === 'fulfilled') {
        setSuccessMessage(
          'Your inquiry was sent to our team, but could not be saved to the client portal.'
        );
        setMessage('');
      } else if (portalResult.status === 'fulfilled') {
        const emailError =
          emailResult.reason instanceof Error
            ? emailResult.reason.message
            : 'Formspree could not send the notification.';
        setError(`Your inquiry was saved to the client portal, but email notification failed: ${emailError}`);
      } else {
        const emailError =
          emailResult.reason instanceof Error
            ? emailResult.reason.message
            : 'Formspree could not send the notification.';
        const portalError =
          portalResult.reason instanceof Error
            ? portalResult.reason.message
            : 'The inquiry could not be saved to the client portal.';
        setError(`${emailError} ${portalError}`);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-[#080B1A]/75 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="collab-modal-title"
    >
      <div className="relative w-full max-w-3xl max-h-[92vh] overflow-y-auto rounded-2xl sm:rounded-3xl bg-white border border-[#D8DBE5] shadow-[0_30px_90px_-28px_rgba(11,15,38,0.65)] p-5 sm:p-8 lg:p-10 text-[#0B0F26]">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close collaboration form"
          className="absolute top-4 right-4 p-2 rounded-xl text-[#525B7A] hover:text-[#0B0F26] hover:bg-[#F1F2F7] transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="mb-7 pr-10">
          <h2 id="collab-modal-title" className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-[#0B0F26]">
            Let&apos;s Build the Future Together
          </h2>
          <p className="text-sm sm:text-base text-[#525B7A] mt-2">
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
          <form
            action={FORMSPREE_ENDPOINT}
            method="POST"
            onSubmit={handleSubmit}
            className="space-y-5"
          >
            {error && (
              <div role="alert" className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm font-medium text-red-700">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="collab-name" className={LABEL_CLASS_NAME}>
                  Full Name <span className="text-[#5F37D7]">*</span>
                </label>
                <input
                  id="collab-name"
                  name="name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={100}
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your full name"
                  className={FIELD_CLASS_NAME}
                />
              </div>
              <div>
                <label htmlFor="collab-email" className={LABEL_CLASS_NAME}>
                  Email Address <span className="text-[#5F37D7]">*</span>
                </label>
                <input
                  id="collab-email"
                  name="email"
                  type="email"
                  required
                  maxLength={160}
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className={FIELD_CLASS_NAME}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="collab-mobile" className={LABEL_CLASS_NAME}>
                  Mobile Number <span className="text-[#5F37D7]">*</span>
                </label>
                <input
                  id="collab-mobile"
                  name="mobile"
                  type="tel"
                  required
                  maxLength={20}
                  autoComplete="tel"
                  inputMode="tel"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="+1 (555) 123-4567"
                  className={FIELD_CLASS_NAME}
                />
              </div>
              <div>
                <label htmlFor="collab-organisation" className={LABEL_CLASS_NAME}>
                  Organisation (Optional)
                </label>
                <input
                  id="collab-organisation"
                  name="organisation"
                  type="text"
                  maxLength={160}
                  autoComplete="organization"
                  value={organisation}
                  onChange={(e) => setOrganisation(e.target.value)}
                  placeholder="Company or Institution"
                  className={FIELD_CLASS_NAME}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label htmlFor="collab-topic" className={LABEL_CLASS_NAME}>
                  Inquiry Focus <span className="text-[#5F37D7]">*</span>
                </label>
                <select
                  id="collab-topic"
                  name="topic"
                  required
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className={FIELD_CLASS_NAME}
                >
                  {[...new Set([topic, ...INQUIRY_TOPICS])].map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="collab-message" className={LABEL_CLASS_NAME}>
                Project or Collaboration Brief <span className="text-[#5F37D7]">*</span>
              </label>
              <textarea
                id="collab-message"
                name="message"
                required
                minLength={10}
                maxLength={2000}
                rows={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us about your objectives, timeline, or technical goals..."
                className={`${FIELD_CLASS_NAME} min-h-32 resize-y`}
              />
            </div>

            <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-3 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-3 rounded-xl text-sm font-semibold text-[#525B7A] hover:bg-[#F1F2F7] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-3 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#5F37D7] to-[#447FE7] hover:brightness-105 shadow-lg shadow-[#5F37D7]/20 transition-all disabled:opacity-60 cursor-pointer"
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
