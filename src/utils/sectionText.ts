import type { CmsSection } from '../types/cms';

/** A text field from a page block, or the fallback when the admin left it empty. */
export function secText(section: CmsSection | undefined, field: 'title' | 'subheading' | 'description', fallback: string): string {
  const v = section?.[field];
  return typeof v === 'string' && v.trim() ? v : fallback;
}

/** A text value from a block's extra content (button text, highlight, etc.), or the fallback. */
export function secContent(section: CmsSection | undefined, key: string, fallback: string): string {
  const v = section?.content?.[key];
  return typeof v === 'string' && v.trim() ? v : fallback;
}

/**
 * Splits a headline around its highlighted words so they can be styled differently.
 * If the highlight isn't found in the title, the whole title is returned as `before`.
 */
export function splitHighlight(title: string, highlight: string): { before: string; mark: string; after: string } {
  const idx = highlight ? title.indexOf(highlight) : -1;
  if (idx < 0) return { before: title, mark: '', after: '' };
  return {
    before: title.slice(0, idx),
    mark: highlight,
    after: title.slice(idx + highlight.length),
  };
}
