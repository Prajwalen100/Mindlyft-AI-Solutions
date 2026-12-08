import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight, Plus } from 'lucide-react';

interface FaqItem {
  question: string;
  answer: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'What types of businesses can benefit from MindLyft AI solutions?',
    answer:
      'MindLyft AI serves organizations across industries—from enterprises and SaaS teams to manufacturing, healthcare, and education. If your teams handle repetitive workflows, customer interactions, or complex operational data, our AI platforms and automation pipelines streamline execution and reduce overhead.',
  },
  {
    question: 'How long does implementation typically take?',
    answer:
      'Implementation timelines depend on scope and integration complexity. Focused workflow tools and department dashboards typically deploy in 2–4 weeks, while custom multi-agent AI architectures and full enterprise suite rollouts take 6–12 weeks with clear phased milestones.',
  },
  {
    question: 'Do I need technical expertise to use your platforms?',
    answer:
      'No technical expertise is required. We design intuitive, role-ready software interfaces across CALIBUPX, EMELLOS, AWFICIO HRMS, AWFISHUB, CRM, and ERP, backed by guided team onboarding, clear documentation, and responsive support.',
  },
  {
    question: 'How do you ensure data security and privacy?',
    answer:
      'Security is built into every layer of our architecture. We apply role-based access control, encrypted data pipelines, and flexible cloud or private enterprise deployment models so your organizational and client data stays protected.',
  },
  {
    question: 'What kind of operational ROI can we expect?',
    answer:
      'Most organizations realize measurable efficiency gains within the first 3–6 months—including faster internal and customer coordination, major reductions in manual tracking, and real-time leadership visibility across departments.',
  },
  {
    question: 'Can MindLyft AI integrate with our existing systems?',
    answer:
      'Yes. Our platforms and custom automation pipelines integrate cleanly with your existing ERP, CRM, payroll, database, and communication tools via secure REST APIs and webhooks without disruptive migrations.',
  },
  {
    question: 'How do you handle AI reliability and human oversight?',
    answer:
      'We build validation guardrails, confidence thresholds, audit trails, and human-in-the-loop approval checkpoints directly into automated workflows alongside continuous monitoring so your teams retain full control.',
  },
  {
    question: 'Do you offer ongoing support and maintenance?',
    answer:
      'Yes. Every enterprise engagement includes proactive monitoring, regular software updates, model and performance optimization, and dedicated engineering support from our team in Pune.',
  },
  {
    question: 'How customizable are your products and AI workflows?',
    answer:
      'Highly customizable. Alongside our core product suite, we tailor workflows, data connectors, analytics views, and custom agentic pipelines around your exact operational requirements.',
  },
  {
    question: "What's the difference between your software suite and custom R&D engineering?",
    answer:
      'Our software suite—including EMELLOS, CALIBUPX, AWFICIO, AWFISHUB, Mindlyft Finance, Placement Assistance Software, AI-Powered Recruitment Platform, CRM, and ERP—gives organizations ready-to-deploy platforms, while our Services and R&D Labs engineer custom AI, computer vision, robotics, and UAV systems built for specialized applications.',
  },
];

export function FaqSection() {
  const prefersReduced = useReducedMotion();
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggleItem = (idx: number) => {
    setOpenIndex((prev) => (prev === idx ? null : idx));
  };

  return (
    <section
      id="faq"
      aria-label="Frequently Asked Questions"
      className="relative py-12 sm:py-14 bg-[#0E0B1D] text-white overflow-x-clip"
    >
      {/* Subtle Violet Ambient Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 -left-24 w-[460px] h-[460px] rounded-full blur-3xl opacity-30"
        style={{
          background:
            'radial-gradient(circle, rgba(90, 59, 140, 0.5) 0%, rgba(42, 30, 77, 0.22) 55%, transparent 75%)',
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Column: MindLyft AI Sticky Header + Consultation Card */}
          <div className="lg:col-span-5 lg:sticky lg:top-24 self-start">
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl lg:text-4xl leading-[1.12] tracking-[-0.025em] text-white text-balance mb-4">
              Frequently Asked{' '}
              <span className="bg-gradient-to-r from-[#C9C2E3] via-[#8B7CC7] to-white bg-clip-text text-transparent">
                Questions
              </span>
            </h2>

            <p className="text-sm sm:text-base text-[#C9C2E3]/90 leading-relaxed max-w-md mb-8">
              Everything you need to know about MindLyft AI platforms, automation systems, and
              custom enterprise deployment.
            </p>

            <div className="rounded-2xl bg-gradient-to-br from-[#2A1E4D]/75 to-[#140F2B]/90 border border-[#3A3A52]/80 p-6 max-w-sm shadow-[0_18px_50px_-16px_rgba(90,59,140,0.45)]">
              <div className="font-display font-bold text-base text-white mb-1.5">
                Still have questions?
              </div>
              <p className="text-xs sm:text-sm text-[#C9C2E3]/85 leading-relaxed mb-5">
                Speak directly with our engineering team to plan a tailored workflow walkthrough.
              </p>
              <a
                href="https://calendly.com/solutions-mindlyftai/30min"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-shimmer inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-[#5A3B8C] to-[#8B7CC7] border border-[#C9C2E3]/30 shadow-[0_0_24px_-4px_rgba(139,124,199,0.65)] hover:brightness-110 transition-all whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Schedule a Call</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Right Column: Clean Hairline Accordion in 6-Color Palette */}
          <div className="lg:col-span-7">
            <div className="divide-y divide-[#3A3A52]/65 border-y border-[#3A3A52]/65">
              {FAQ_ITEMS.map((item, idx) => {
                const isOpen = openIndex === idx;
                const numberLabel = String(idx + 1).padStart(2, '0');

                return (
                  <div
                    key={item.question}
                    className={`transition-colors duration-200 ${
                      isOpen ? 'bg-[#2A1E4D]/45' : 'bg-transparent'
                    }`}
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => toggleItem(idx)}
                      className="w-full py-5 sm:py-6 px-3 sm:px-5 flex items-center justify-between gap-4 text-left group cursor-pointer"
                    >
                      <div className="flex items-start gap-4 min-w-0">
                        <span
                          className={`font-mono-tabular text-xs font-semibold mt-1.5 shrink-0 transition-colors ${
                            isOpen
                              ? 'text-[#C9C2E3]'
                              : 'text-[#8B7CC7]/75 group-hover:text-[#C9C2E3]'
                          }`}
                        >
                          {numberLabel}
                        </span>
                        <span
                          className={`font-display font-bold text-base sm:text-lg leading-snug tracking-[-0.01em] transition-colors duration-200 ${
                            isOpen
                              ? 'text-white'
                              : 'text-white/90 group-hover:text-[#C9C2E3]'
                          }`}
                        >
                          {item.question}
                        </span>
                      </div>

                      <span
                        aria-hidden="true"
                        className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-all duration-200 ${
                          isOpen
                            ? 'bg-gradient-to-br from-[#5A3B8C] to-[#8B7CC7] text-white shadow-sm shadow-[#8B7CC7]/40 rotate-45'
                            : 'bg-[#15102C] border border-[#3A3A52] text-[#C9C2E3] group-hover:border-[#8B7CC7] group-hover:text-white rotate-0'
                        }`}
                      >
                        <Plus className="w-4 h-4 stroke-[2.2]" />
                      </span>
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          key="content"
                          initial={prefersReduced ? false : { opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={prefersReduced ? undefined : { opacity: 0, height: 0 }}
                          transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                          className="overflow-hidden"
                        >
                          <p className="text-sm sm:text-[15px] text-[#C9C2E3]/90 leading-relaxed pb-6 pl-12 sm:pl-14 pr-6 sm:pr-12 max-w-2xl">
                            {item.answer}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
