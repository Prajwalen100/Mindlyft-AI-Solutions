import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight, Plus } from 'lucide-react';
import { SectionKicker } from './MotionPrimitives';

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
      'No technical expertise is required. We design intuitive, role-ready software interfaces across EMELLOS, HRMS, CRMS, and ERP, backed by guided team onboarding, clear documentation, and responsive support.',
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
      'Our software suite—including EMELLOS, HRMS, CRMS, ERP, Department Monitoring, and Sales Tracker—gives organizations ready-to-deploy platforms, while our Services and R&D Labs engineer custom AI, computer vision, robotics, and UAV systems built for specialized applications.',
  },
];

interface FaqSectionProps {
  onOpenCollab: (topic?: string) => void;
}

export function FaqSection({ onOpenCollab }: FaqSectionProps) {
  const prefersReduced = useReducedMotion();
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggleItem = (idx: number) => {
    setOpenIndex((prev) => (prev === idx ? null : idx));
  };

  return (
    <section
      id="faq"
      className="relative py-24 bg-white text-[#0B0F26] border-t border-[#0B0F26]/8 overflow-x-clip"
    >
      {/* Subtle MindLyft Violet / Cobalt Ambient Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 -left-24 w-[420px] h-[420px] rounded-full blur-3xl opacity-30"
        style={{
          background:
            'radial-gradient(circle, rgba(95, 55, 215, 0.14) 0%, rgba(68, 127, 231, 0.08) 55%, transparent 75%)',
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Column: MindLyft AI Sticky Header + Consultation Card */}
          <div className="lg:col-span-5 lg:sticky lg:top-24 self-start">
            <SectionKicker className="mb-4">
              FAQ · Answers &amp; Clarity
            </SectionKicker>

            <h2 className="font-display font-extrabold text-3xl sm:text-4xl lg:text-[44px] leading-[1.12] tracking-[-0.025em] text-[#0B0F26] text-balance mb-4">
              Frequently Asked{' '}
              <span className="bg-gradient-to-r from-[#5F37D7] to-[#447FE7] bg-clip-text text-transparent">
                Questions
              </span>
            </h2>

            <p className="text-sm sm:text-base text-[#525B7A] leading-relaxed max-w-md mb-8">
              Everything you need to know about MindLyft AI platforms, automation systems, and
              custom enterprise deployment.
            </p>

            <div className="rounded-2xl bg-[#F7F8FC] border border-[#0B0F26]/10 p-6 max-w-sm">
              <div className="font-display font-bold text-base text-[#0B0F26] mb-1.5">
                Still have questions?
              </div>
              <p className="text-xs sm:text-sm text-[#525B7A] leading-relaxed mb-5">
                Speak directly with our engineering team to plan a tailored workflow walkthrough.
              </p>
              <button
                type="button"
                onClick={() => onOpenCollab('Schedule a Call')}
                className="btn-shimmer inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-[#5F37D7] to-[#447FE7] shadow-md shadow-[#5F37D7]/20 hover:brightness-110 transition-all whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Schedule a Call</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Right Column: Clean Hairline Accordion Styled to Match MindLyft AI */}
          <div className="lg:col-span-7">
            <div className="divide-y divide-[#0B0F26]/10 border-y border-[#0B0F26]/10">
              {FAQ_ITEMS.map((item, idx) => {
                const isOpen = openIndex === idx;
                const numberLabel = String(idx + 1).padStart(2, '0');

                return (
                  <div
                    key={item.question}
                    className={`transition-colors duration-200 ${
                      isOpen ? 'bg-[#F7F8FC]/75' : 'bg-white'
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
                              ? 'text-[#5F37D7]'
                              : 'text-[#525B7A]/70 group-hover:text-[#5F37D7]'
                          }`}
                        >
                          {numberLabel}
                        </span>
                        <span
                          className={`font-display font-bold text-base sm:text-lg leading-snug tracking-[-0.01em] transition-colors duration-200 ${
                            isOpen
                              ? 'text-[#0B0F26]'
                              : 'text-[#0B0F26] group-hover:text-[#5F37D7]'
                          }`}
                        >
                          {item.question}
                        </span>
                      </div>

                      <span
                        aria-hidden="true"
                        className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-all duration-200 ${
                          isOpen
                            ? 'bg-gradient-to-br from-[#5F37D7] to-[#447FE7] text-white shadow-sm shadow-[#5F37D7]/30 rotate-45'
                            : 'bg-[#F7F8FC] border border-[#0B0F26]/10 text-[#5F37D7] group-hover:border-[#5F37D7]/45 group-hover:bg-white rotate-0'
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
                          <p className="text-sm sm:text-[15px] text-[#525B7A] leading-relaxed pb-6 pl-12 sm:pl-14 pr-6 sm:pr-12 max-w-2xl">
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
