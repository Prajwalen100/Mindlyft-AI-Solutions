import type { CmsPage } from '../types/cms';
import { DynamicSectionRenderer } from '../components/DynamicSectionRenderer';

interface DynamicCmsPageProps {
  page: CmsPage;
  onNavigate: (path: string) => void;
  onOpenCollab: (topic?: string) => void;
}

export function DynamicCmsPage({ page, onNavigate, onOpenCollab }: DynamicCmsPageProps) {
  const orderedSections = [...page.sections].sort((a, b) => a.displayOrder - b.displayOrder);

  return (
    <div className="bg-[#050714] text-white min-h-[70vh]">
      {orderedSections.length === 0 ? (
        <section className="pt-36 pb-24 max-w-4xl mx-auto px-5 sm:px-8 text-center">
          <h1 className="font-display font-extrabold text-4xl text-white mb-4">{page.title}</h1>
          {page.description && (
            <p className="text-base text-[#B8C4EC] leading-relaxed">{page.description}</p>
          )}
        </section>
      ) : (
        orderedSections.map((sec) => (
          <DynamicSectionRenderer
            key={sec.id}
            section={sec}
            onNavigate={onNavigate}
            onOpenCollab={onOpenCollab}
          />
        ))
      )}
    </div>
  );
}
