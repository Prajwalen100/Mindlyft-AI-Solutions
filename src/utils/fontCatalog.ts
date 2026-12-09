import type { CustomWebFont } from '../types/visual';
import { sanitizeUrl } from './cmsSanitize';

export interface FontOption {
  name: string;
  category: 'sans' | 'serif' | 'mono' | 'custom';
  weights: Array<{ value: string; label: string }>;
}

const ALL_WEIGHT_LABELS: Record<string, string> = {
  '100': 'Thin (100)',
  '200': 'Extra Light (200)',
  '300': 'Light (300)',
  '400': 'Regular (400)',
  '500': 'Medium (500)',
  '600': 'Semi Bold (600)',
  '700': 'Bold (700)',
  '800': 'Extra Bold (800)',
  '900': 'Black (900)',
};

function makeWeights(list: string[]) {
  return list.map((w) => ({ value: w, label: ALL_WEIGHT_LABELS[w] || w }));
}

export const FONT_CATALOG: FontOption[] = [
  { name: 'Inter', category: 'sans', weights: makeWeights(['100', '200', '300', '400', '500', '600', '700', '800', '900']) },
  { name: 'Poppins', category: 'sans', weights: makeWeights(['100', '200', '300', '400', '500', '600', '700', '800', '900']) },
  { name: 'Roboto', category: 'sans', weights: makeWeights(['100', '300', '400', '500', '700', '900']) },
  { name: 'Montserrat', category: 'sans', weights: makeWeights(['100', '200', '300', '400', '500', '600', '700', '800', '900']) },
  { name: 'Open Sans', category: 'sans', weights: makeWeights(['300', '400', '500', '600', '700', '800']) },
  { name: 'Lato', category: 'sans', weights: makeWeights(['100', '300', '400', '700', '900']) },
  { name: 'Nunito', category: 'sans', weights: makeWeights(['200', '300', '400', '500', '600', '700', '800', '900']) },
  { name: 'Playfair Display', category: 'serif', weights: makeWeights(['400', '500', '600', '700', '800', '900']) },
  { name: 'Space Grotesk', category: 'sans', weights: makeWeights(['300', '400', '500', '600', '700']) },
  { name: 'DM Sans', category: 'sans', weights: makeWeights(['100', '200', '300', '400', '500', '600', '700', '800', '900']) },
  { name: 'Plus Jakarta Sans', category: 'sans', weights: makeWeights(['400', '500', '600', '700', '800']) },
  { name: 'Manrope', category: 'sans', weights: makeWeights(['400', '500', '600', '700', '800']) },
  { name: 'Inter Tight', category: 'sans', weights: makeWeights(['400', '500', '600', '700']) },
  { name: 'Sora', category: 'sans', weights: makeWeights(['300', '400', '600', '700']) },
  { name: 'JetBrains Mono', category: 'mono', weights: makeWeights(['400', '500', '600', '700']) },
];

export function getWeightsForFont(fontName: string): Array<{ value: string; label: string }> {
  const clean = fontName.replace(/['"]/g, '').split(',')[0].trim().toLowerCase();
  const found = FONT_CATALOG.find((f) => f.name.toLowerCase() === clean);
  if (found) return found.weights;
  return makeWeights(['300', '400', '500', '600', '700', '800']);
}

const GOOGLE_FONT_SET = new Set(
  FONT_CATALOG.map((f) => f.name)
);

export function ensureFontsLoaded(fontNames: string[], customFonts: CustomWebFont[] = []): void {
  if (typeof document === 'undefined') return;

  const googleNeeded = new Set<string>();
  for (const raw of fontNames) {
    if (!raw) continue;
    const base = raw.replace(/['"]/g, '').split(',')[0].trim();
    if (GOOGLE_FONT_SET.has(base)) {
      googleNeeded.add(base);
    }
  }

  if (googleNeeded.size > 0) {
    const familiesParam = Array.from(googleNeeded)
      .sort()
      .map((name) => {
        const opt = FONT_CATALOG.find((f) => f.name === name);
        const ws = opt ? opt.weights.map((w) => w.value).join(';') : '400;600;700';
        const italTuples = opt
          ? [
              ...opt.weights.map((w) => `0,${w.value}`),
              ...opt.weights.map((w) => `1,${w.value}`),
            ].join(';')
          : `0,400;0,700;1,400;1,700`;
        void ws;
        return `family=${encodeURIComponent(name)}:ital,wght@${italTuples}`;
      })
      .join('&');

    const href = `https://fonts.googleapis.com/css2?${familiesParam}&display=swap`;
    let link = document.getElementById('mindlyft-dynamic-fonts') as HTMLLinkElement | null;
    if (!link) {
      link = document.createElement('link');
      link.id = 'mindlyft-dynamic-fonts';
      link.rel = 'stylesheet';
      document.head.appendChild(link);
    }
    if (link.href !== href) {
      link.href = href;
    }
  }

  // Load any custom configured web font stylesheets
  customFonts.forEach((cf, idx) => {
    const cleanUrl = sanitizeUrl(cf.url);
    if (!cleanUrl || (!cleanUrl.startsWith('https://') && !cleanUrl.startsWith('http://') && !cleanUrl.startsWith('/'))) {
      return;
    }
    const id = `mindlyft-custom-font-${idx}`;
    let link = document.getElementById(id) as HTMLLinkElement | null;
    if (!link) {
      link = document.createElement('link');
      link.id = id;
      link.rel = 'stylesheet';
      document.head.appendChild(link);
    }
    if (link.href !== cleanUrl) {
      link.href = cleanUrl;
    }
  });
}
