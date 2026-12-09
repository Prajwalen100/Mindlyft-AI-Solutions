import { Children, isValidElement, type ReactElement, type ReactNode } from 'react';
import { findBuiltinSection } from '../context/CmsContext';
import type { CmsPage } from '../types/cms';

interface PageBlockProps {
  /** Built-in block(s) this piece of the page belongs to. Its position follows their order in the admin. */
  blockKey?: string | string[];
  /** Explicit position, used for blocks added in the admin. */
  order?: number;
  children?: ReactNode;
}

/** Marks one block of a page so <OrderedBlocks> can place it in the order chosen in the admin. */
export function PageBlock({ children }: PageBlockProps) {
  return <>{children}</>;
}

/**
 * Renders a page's blocks in the order set in the admin ("Pages" → move up / move down).
 * - Built-in blocks follow the display order of their CMS section.
 * - Blocks added in the admin are placed by their own display order, between built-in blocks if needed.
 * - `pinned` blocks always stay first (for designs that must open the page).
 * - Pieces without a key stay right after the block written before them.
 */
export function OrderedBlocks({
  page,
  pinned = [],
  children,
}: {
  page: CmsPage | undefined;
  pinned?: string[];
  children?: ReactNode;
}) {
  const items = Children.toArray(children).filter(isValidElement) as ReactElement<PageBlockProps>[];

  let previous = -Infinity;
  const placed = items.map((el, index) => {
    const { blockKey, order } = el.props;
    let position: number;
    let isExtra = false;
    if (typeof order === 'number') {
      position = order;
      isExtra = true;
    } else if (blockKey) {
      const keys = Array.isArray(blockKey) ? blockKey : [blockKey];
      if (keys.some((k) => pinned.includes(k))) {
        position = -Infinity;
      } else {
        const orders = keys
          .map((k) => findBuiltinSection(page, k)?.displayOrder)
          .filter((o): o is number => typeof o === 'number' && Number.isFinite(o));
        position = orders.length > 0 ? Math.min(...orders) : previous;
      }
    } else {
      position = previous;
    }
    if (!isExtra) previous = position;
    return { el, index, position, isExtra };
  });

  placed.sort((a, b) => {
    if (a.position !== b.position) return a.position < b.position ? -1 : 1;
    if (a.isExtra !== b.isExtra) return a.isExtra ? 1 : -1;
    return a.index - b.index;
  });

  return <>{placed.map((p) => p.el)}</>;
}
