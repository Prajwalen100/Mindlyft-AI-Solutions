const ALLOWED_TAGS = new Set([
  'b',
  'strong',
  'i',
  'em',
  'u',
  's',
  'strike',
  'del',
  'br',
  'p',
  'div',
  'span',
  'ul',
  'ol',
  'li',
  'a',
]);

const STRIP_CONTENT_TAGS_RE = /<(script|style|iframe|object|embed|svg|math|form|textarea)[^>]*>[\s\S]*?<\/\1>/gi;
const SELF_CLOSING_UNSAFE_RE = /<(script|style|iframe|object|embed|svg|link|meta|base|input|textarea)[^>]*\/?>/gi;
const STYLE_ALLOW_PROPS = new Set([
  'text-align',
  'color',
  'font-weight',
  'font-style',
  'text-decoration',
]);

export function sanitizeUrl(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';

  // Internal routes, anchors, and MindLyft collab modal actions
  if (
    trimmed.startsWith('/') ||
    trimmed.startsWith('#') ||
    trimmed.startsWith('collab:')
  ) {
    return trimmed;
  }

  // Strip control whitespace before checking protocol
  const normalized = trimmed.replace(/[\u0000-\u001F\s]+/g, '').toLowerCase();
  if (
    normalized.startsWith('http://') ||
    normalized.startsWith('https://') ||
    normalized.startsWith('mailto:') ||
    normalized.startsWith('tel:')
  ) {
    return trimmed;
  }

  return '';
}

function sanitizeInlineStyle(rawStyle: string): string {
  const safeParts: string[] = [];
  for (const decl of rawStyle.split(';')) {
    const idx = decl.indexOf(':');
    if (idx <= 0) continue;
    const prop = decl.slice(0, idx).trim().toLowerCase();
    const val = decl.slice(idx + 1).trim();
    if (!STYLE_ALLOW_PROPS.has(prop)) continue;
    if (/url\s*\(|expression\s*\(|javascript:/i.test(val)) continue;
    if (!/^[#a-zA-Z0-9(),.\s%+-]+$/.test(val)) continue;
    safeParts.push(`${prop}: ${val}`);
  }
  return safeParts.join('; ');
}

function sanitizeTagAttributes(tagName: string, rawAttrs: string): string {
  if (tagName === 'br') return '';
  const outAttrs: string[] = [];
  const attrRe = /([a-zA-Z0-9-]+)\s*(?:=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g;
  let match: RegExpExecArray | null;

  let hasBlankTarget = false;
  while ((match = attrRe.exec(rawAttrs)) !== null) {
    const name = match[1].toLowerCase();
    const val = match[2] ?? match[3] ?? match[4] ?? '';
    if (name.startsWith('on')) continue;

    if (tagName === 'a') {
      if (name === 'href') {
        const cleanHref = sanitizeUrl(val);
        if (cleanHref) outAttrs.push(`href="${cleanHref.replace(/"/g, '&quot;')}"`);
      } else if (name === 'target' && (val === '_blank' || val === '_self')) {
        outAttrs.push(`target="${val}"`);
        if (val === '_blank') hasBlankTarget = true;
      }
    }

    // Keep CSS class names so edited text keeps the site's colours and highlights.
    // Only plain class-name characters are allowed (no quotes or angle brackets).
    if (name === 'class') {
      const cleanClass = val
        .split(/\s+/)
        .filter((c) => /^[\w\-:/[\]#.%()!]+$/.test(c))
        .join(' ')
        .slice(0, 600);
      if (cleanClass) outAttrs.push(`class="${cleanClass}"`);
    }

    if (name === 'style') {
      const cleanStyle = sanitizeInlineStyle(val);
      if (cleanStyle) outAttrs.push(`style="${cleanStyle.replace(/"/g, '&quot;')}"`);
    }
  }

  if (tagName === 'a' && hasBlankTarget) {
    outAttrs.push('rel="noopener noreferrer"');
  }

  return outAttrs.length > 0 ? ' ' + outAttrs.join(' ') : '';
}

export function sanitizeRichHtml(rawHtml: unknown): string {
  if (typeof rawHtml !== 'string') return '';
  let html = rawHtml
    .replace(STRIP_CONTENT_TAGS_RE, '')
    .replace(SELF_CLOSING_UNSAFE_RE, '');

  html = html.replace(/<\/?([a-zA-Z0-9-]+)([^>]*)>/g, (full, rawTag: string, rawAttrs: string) => {
    const tag = rawTag.toLowerCase();
    const isClosing = full.startsWith('</');
    if (!ALLOWED_TAGS.has(tag)) {
      return '';
    }
    if (isClosing) {
      return tag === 'br' ? '' : `</${tag}>`;
    }
    const attrs = sanitizeTagAttributes(tag, rawAttrs || '');
    return tag === 'br' ? '<br />' : `<${tag}${attrs}>`;
  });

  return html;
}
