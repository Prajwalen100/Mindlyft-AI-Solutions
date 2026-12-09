import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  BarChart3,
  Briefcase,
  Calendar,
  Code,
  FileText,
  Image as ImageIcon,
  Layers,
  Mail,
  Megaphone,
  MessageSquareQuote,
  Package,
  PlayCircle,
  Save,
  Send,
  Sparkles,
  Users,
} from 'lucide-react';
import type { CmsPage, SectionType } from '../../types/cms';
import { AdminModal, inputCls, labelCls } from './AdminUi';

export interface SectionTemplateDef {
  type: SectionType;
  label: string;
  desc: string;
  exampleHeading: string;
  icon: typeof FileText;
  supportsButton?: boolean;
}

export const FRIENDLY_SECTION_TEMPLATES: SectionTemplateDef[] = [
  {
    type: 'hero',
    label: 'Top Welcome Banner',
    desc: 'Large headline, short intro & main action button.',
    exampleHeading: 'Welcome to MindLyft AI',
    icon: Sparkles,
    supportsButton: true,
  },
  {
    type: 'text_content',
    label: 'Text Block',
    desc: 'Clean heading with a story or announcement paragraph.',
    exampleHeading: 'About This Initiative',
    icon: FileText,
    supportsButton: true,
  },
  {
    type: 'image_text',
    label: 'Text + Photo',
    desc: 'Photo side-by-side with your heading and description.',
    exampleHeading: 'Built With Precision',
    icon: Layers,
    supportsButton: true,
  },
  {
    type: 'team_grid',
    label: 'Team Members',
    desc: 'Shows people and leadership cards from your Team.',
    exampleHeading: 'Meet Our Team',
    icon: Users,
  },
  {
    type: 'services_grid',
    label: 'Services List',
    desc: 'Shows your services & capabilities in clean cards.',
    exampleHeading: 'What We Deliver',
    icon: Briefcase,
  },
  {
    type: 'product_cards',
    label: 'Products Showcase',
    desc: 'Shows product cards automatically from Products.',
    exampleHeading: 'Explore Our Platforms',
    icon: Package,
  },
  {
    type: 'portfolio_grid',
    label: 'Portfolio & Projects',
    desc: 'Shows client case studies from your Portfolio.',
    exampleHeading: 'Featured Client Work',
    icon: Layers,
  },
  {
    type: 'statistics',
    label: 'Key Numbers / Stats',
    desc: 'Highlight big achievements like 99% or 10x.',
    exampleHeading: 'Our Impact in Numbers',
    icon: BarChart3,
  },
  {
    type: 'testimonials',
    label: 'Client Reviews',
    desc: 'Share quotes & feedback from happy clients.',
    exampleHeading: 'What Clients Say',
    icon: MessageSquareQuote,
  },
  {
    type: 'events_sessions',
    label: 'Events & Sessions',
    desc: 'Shows upcoming workshops and live sessions.',
    exampleHeading: 'Upcoming Events & Sessions',
    icon: Calendar,
  },
  {
    type: 'image_gallery',
    label: 'Photo Gallery',
    desc: 'Display multiple photos in a neat visual grid.',
    exampleHeading: 'Inside Our Workspace',
    icon: ImageIcon,
  },
  {
    type: 'video',
    label: 'Video Showcase',
    desc: 'Embed a product demo or intro video with title.',
    exampleHeading: 'Watch It in Action',
    icon: PlayCircle,
  },
  {
    type: 'cta',
    label: 'Action Banner',
    desc: 'Eye-catching strip inviting visitors to get started.',
    exampleHeading: 'Ready to Work Together?',
    icon: Megaphone,
    supportsButton: true,
  },
  {
    type: 'contact',
    label: 'Contact Section',
    desc: 'Invite visitors to message or book a call with you.',
    exampleHeading: 'Connect With Our Team',
    icon: Mail,
    supportsButton: true,
  },
  {
    type: 'custom_html',
    label: 'Custom Code (Advanced)',
    desc: 'Insert custom HTML or embed widgets (Super Admin only).',
    exampleHeading: 'Custom Embed',
    icon: Code,
  },
];

function MiniLayoutPreview({ type }: { type: SectionType }) {
  switch (type) {
    case 'hero':
    case 'cta':
      return (
        <div className="h-11 rounded-lg bg-[#F5F2FC] border border-[#E2DCF3] flex flex-col items-center justify-center gap-1 px-3">
          <div className="w-16 h-1.5 rounded-full bg-[#5A3B8C]" />
          <div className="w-24 h-1 rounded-full bg-[#C7B8EA]" />
          <div className="w-9 h-2 rounded-full bg-[#8B7CC7] mt-0.5" />
        </div>
      );
    case 'image_text':
      return (
        <div className="h-11 rounded-lg bg-[#F5F2FC] border border-[#E2DCF3] grid grid-cols-2 gap-1.5 p-1.5 items-center">
          <div className="space-y-1">
            <div className="w-10 h-1.5 rounded-full bg-[#5A3B8C]" />
            <div className="w-12 h-1 rounded-full bg-[#C7B8EA]" />
            <div className="w-8 h-1 rounded-full bg-[#C7B8EA]" />
          </div>
          <div className="h-full rounded bg-[#DED5F5]" />
        </div>
      );
    case 'image_gallery':
    case 'product_cards':
    case 'services_grid':
    case 'portfolio_grid':
      return (
        <div className="h-11 rounded-lg bg-[#F5F2FC] border border-[#E2DCF3] grid grid-cols-3 gap-1.5 p-1.5">
          <div className="rounded bg-[#DED5F5]" />
          <div className="rounded bg-[#DED5F5]" />
          <div className="rounded bg-[#DED5F5]" />
        </div>
      );
    case 'team_grid':
      return (
        <div className="h-11 rounded-lg bg-[#F5F2FC] border border-[#E2DCF3] flex items-center justify-center gap-2.5">
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex flex-col items-center gap-0.5">
              <div className="w-4 h-4 rounded-full bg-[#8B7CC7]" />
              <div className="w-5 h-1 rounded-full bg-[#C7B8EA]" />
            </div>
          ))}
        </div>
      );
    case 'statistics':
      return (
        <div className="h-11 rounded-lg bg-[#F5F2FC] border border-[#E2DCF3] grid grid-cols-3 gap-1.5 p-1.5 items-center text-center">
          {['99%', '10x', '24/7'].map((n) => (
            <div key={n} className="rounded bg-white py-1 text-[8px] font-extrabold text-[#5A3B8C]">
              {n}
            </div>
          ))}
        </div>
      );
    case 'video':
      return (
        <div className="h-11 rounded-lg bg-[#F5F2FC] border border-[#E2DCF3] flex items-center justify-center">
          <div className="w-7 h-5 rounded bg-[#DED5F5] flex items-center justify-center">
            <div className="w-0 h-0 border-l-[6px] border-l-[#5A3B8C] border-y-[4px] border-y-transparent ml-0.5" />
          </div>
        </div>
      );
    default:
      return (
        <div className="h-11 rounded-lg bg-[#F5F2FC] border border-[#E2DCF3] flex flex-col justify-center gap-1 px-3">
          <div className="w-14 h-1.5 rounded-full bg-[#5A3B8C]" />
          <div className="w-full h-1 rounded-full bg-[#C7B8EA]" />
          <div className="w-3/4 h-1 rounded-full bg-[#C7B8EA]" />
        </div>
      );
  }
}

export function buildDefaultContentForTemplate(
  type: SectionType,
  primaryButtonText = ''
): Record<string, unknown> {
  const base: Record<string, unknown> = {
    alignment: 'center',
    bgType: 'default',
  };
  if (primaryButtonText.trim()) {
    base.primaryButtonText = primaryButtonText.trim();
    base.primaryButtonLink = 'collab:New Section Inquiry';
  } else if (type === 'hero' || type === 'cta' || type === 'contact') {
    base.primaryButtonText = type === 'contact' ? 'Connect With Us' : 'Explore More';
    base.primaryButtonLink = 'collab:General Inquiry';
  }
  if (type === 'hero') {
    base.highlightText = 'With MindLyft AI';
  } else if (type === 'statistics') {
    base.metrics = [
      { value: '99.9%', label: 'System Reliability', sublabel: 'Production SLA' },
      { value: '10x', label: 'Workflow Speed', sublabel: 'Automated execution' },
      { value: '24/7', label: 'Intelligent Ops', sublabel: 'Continuous monitoring' },
    ];
  } else if (type === 'testimonials') {
    base.reviews = [
      {
        name: 'Client Executive',
        role: 'Chief Technology Officer',
        company: 'Enterprise Partner',
        quote: 'MindLyft AI delivered measurable operational impact across our workflows.',
      },
    ];
  } else if (type === 'image_gallery') {
    base.images = [];
  } else if (type === 'custom_html') {
    base.customHtml =
      '<div class="p-6 rounded-2xl border border-white/15 bg-[#171133]/70 text-center"><h3 class="text-xl font-bold text-white mb-2">Custom Section Block</h3><p class="text-sm text-[#C9C2E3]">Edit or customize this block anytime.</p></div>';
  }
  return base;
}

export function AddSectionWizardModal({
  open,
  pages,
  initialPageId,
  isSuperAdmin,
  submitting,
  onClose,
  onCreate,
}: {
  open: boolean;
  pages: CmsPage[];
  initialPageId: number | null;
  isSuperAdmin: boolean;
  submitting: boolean;
  onClose: () => void;
  onCreate: (payload: {
    pageId: number;
    sectionType: SectionType;
    title: string;
    subheading: string;
    description: string;
    primaryButtonText: string;
    publishNow: boolean;
  }) => Promise<void>;
}) {
  const [step, setStep] = useState<1 | 2>(1);
  const [pageId, setPageId] = useState<number>(initialPageId ?? pages[0]?.id ?? 0);
  const [selectedType, setSelectedType] = useState<SectionType>('text_content');
  const [title, setTitle] = useState('');
  const [subheading, setSubheading] = useState('');
  const [description, setDescription] = useState('');
  const [buttonText, setButtonText] = useState('');

  useEffect(() => {
    if (open) {
      setStep(1);
      setPageId(initialPageId && pages.some((p) => p.id === initialPageId) ? initialPageId : (pages[0]?.id ?? 0));
      setSelectedType('text_content');
      setTitle('');
      setSubheading('');
      setDescription('');
      setButtonText('');
    }
  }, [open, initialPageId, pages]);

  const templates = FRIENDLY_SECTION_TEMPLATES.filter(
    (t) => t.type !== 'custom_html' || isSuperAdmin
  );
  const chosenTpl = templates.find((t) => t.type === selectedType) || templates[0];
  const targetPage = pages.find((p) => p.id === pageId) || pages[0];

  const handleChooseTemplate = (type: SectionType) => {
    setSelectedType(type);
    setStep(2);
  };

  return (
    <AdminModal
      open={open}
      title={step === 1 ? 'Step 1 of 2: What Do You Want to Add?' : `Step 2 of 2: Customize "${chosenTpl.label}"`}
      subtitle={
        step === 1
          ? `Click any block below to add it to ${targetPage ? `"${targetPage.title}"` : 'your page'}.`
          : `Adding to "${targetPage?.title || 'Page'}" — you can change all text again later.`
      }
      onClose={onClose}
      maxWidth="max-w-3xl"
    >
      {step === 1 ? (
        <div className="space-y-4">
          {pages.length > 1 && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#F8F6FC] border border-[#DCD5F0] px-3.5 py-2.5">
              <span className="text-xs font-semibold text-[#433A63]">
                Adding section to page:
              </span>
              <select
                value={pageId}
                onChange={(e) => setPageId(Number(e.target.value))}
                className="px-3 py-1.5 rounded-lg bg-white border border-[#DCD5F0] text-xs font-bold text-[#171133] focus:outline-none focus:border-[#7C63BA]"
              >
                {pages.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title} ({p.slug})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {templates.map((tpl) => {
              const Icon = tpl.icon;
              return (
                <button
                  key={tpl.type}
                  type="button"
                  onClick={() => handleChooseTemplate(tpl.type)}
                  className="group rounded-2xl border border-[#DCD5F0] bg-white hover:border-[#7C63BA] hover:shadow-md hover:shadow-[#5A3B8C]/10 p-3 text-left transition-all cursor-pointer space-y-2.5"
                >
                  <MiniLayoutPreview type={tpl.type} />
                  <div>
                    <div className="flex items-center gap-1.5 font-bold text-xs text-[#171133] group-hover:text-[#5A3B8C]">
                      <Icon className="w-3.5 h-3.5 text-[#5A3B8C] shrink-0" />
                      <span>{tpl.label}</span>
                    </div>
                    <p className="text-[11px] text-[#625985] leading-snug mt-1">
                      {tpl.desc}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3 rounded-xl bg-[#F8F6FC] border border-[#DCD5F0] p-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-24 shrink-0">
                <MiniLayoutPreview type={chosenTpl.type} />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-[#171133]">{chosenTpl.label}</div>
                <div className="text-[11px] text-[#625985] truncate">{chosenTpl.desc}</div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setStep(1)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-[#5A3B8C] bg-white border border-[#DCD5F0] hover:border-[#7C63BA] shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Change Layout</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className={labelCls}>Which Page?</label>
              <select
                value={pageId}
                onChange={(e) => setPageId(Number(e.target.value))}
                className={inputCls}
              >
                {pages.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title} ({p.slug})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>Section Heading</label>
              <input
                type="text"
                autoFocus
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={chosenTpl.exampleHeading}
                className={inputCls}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className={labelCls}>Small Subtitle Above Heading (Optional)</label>
              <input
                type="text"
                value={subheading}
                onChange={(e) => setSubheading(e.target.value)}
                placeholder="e.g. Featured Highlights"
                className={inputCls}
              />
            </div>
            {chosenTpl.supportsButton && (
              <div>
                <label className={labelCls}>Button Text (Optional)</label>
                <input
                  type="text"
                  value={buttonText}
                  onChange={(e) => setButtonText(e.target.value)}
                  placeholder="e.g. Learn More or Get Started"
                  className={inputCls}
                />
              </div>
            )}
          </div>

          <div>
            <label className={labelCls}>Paragraph Text (Optional)</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Write a short introduction for this section (you can edit it anytime)..."
              className={inputCls}
            />
          </div>

          <div className="pt-3 border-t border-[#E2DCF3] flex flex-wrap items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-[#433A63] bg-white border border-[#DCD5F0] hover:border-[#7C63BA] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={() =>
                onCreate({
                  pageId,
                  sectionType: selectedType,
                  title: title.trim() || chosenTpl.exampleHeading,
                  subheading: subheading.trim() || 'MindLyft AI',
                  description: description.trim() || chosenTpl.desc,
                  primaryButtonText: buttonText.trim(),
                  publishNow: false,
                })
              }
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-[#171133] bg-[#F2EEF9] hover:bg-[#5A3B8C] hover:text-white border border-[#C7B8EA] cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{submitting ? 'Adding...' : 'Save as Draft'}</span>
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={() =>
                onCreate({
                  pageId,
                  sectionType: selectedType,
                  title: title.trim() || chosenTpl.exampleHeading,
                  subheading: subheading.trim() || 'MindLyft AI',
                  description: description.trim() || chosenTpl.desc,
                  primaryButtonText: buttonText.trim(),
                  publishNow: true,
                })
              }
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-[#5A3B8C] to-[#8B7CC7] hover:brightness-110 shadow-md shadow-[#5A3B8C]/15 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{submitting ? 'Publishing...' : 'Publish to Live Website'}</span>
            </button>
          </div>
        </div>
      )}
    </AdminModal>
  );
}
