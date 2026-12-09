import { useState } from 'react';
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  ChevronDown,
  ChevronRight,
  Minus,
  Plus,
  RotateCcw,
} from 'lucide-react';
import type { ElementTypography, VisualElementPayload } from '../../types/visual';
import { FONT_CATALOG, getWeightsForFont } from '../../utils/fontCatalog';
import { inputCls, labelCls } from './AdminUi';

const COLOR_PRESETS = [
  '#FFFFFF',
  '#C9C2E3',
  '#8B7CC7',
  '#5A3B8C',
  '#2A1E4D',
  '#0E0B1D',
  '#38BDF8',
  '#34D399',
  '#FBBF24',
  '#F472B6',
];

const GRADIENT_PRESETS = [
  { label: 'Violet Lavender', val: 'linear-gradient(90deg, #8B7CC7 0%, #C9C2E3 50%, #FFFFFF 100%)' },
  { label: 'Royal Violet', val: 'linear-gradient(90deg, #C9C2E3 0%, #8B7CC7 55%, #5A3B8C 100%)' },
  { label: 'Cyber Mint', val: 'linear-gradient(90deg, #38BDF8 0%, #34D399 100%)' },
];

function hexToRgbString(hex: string): string {
  const clean = hex.replace('#', '').trim();
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return '';
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgb(${r}, ${g}, ${b})`;
}

function rgbStringToHex(rgb: string): string | null {
  const m = rgb.match(/rgba?\s*\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})/i);
  if (!m) return null;
  const toHex = (n: number) => Math.max(0, Math.min(255, n)).toString(16).padStart(2, '0');
  return `#${toHex(Number(m[1]))}${toHex(Number(m[2]))}${toHex(Number(m[3]))}`.toUpperCase();
}

// Formatted text (bold, italic, coloured words) is stored as HTML. The admin only ever
// sees and types plain words; the formatting is kept by putting the new words back
// into the same formatted pieces, in order.
const FORMATTING_TAG_RE = /<\/?(span|em|strong|b|i|u|s|br|a|p|div|ul|ol|li)\b[^>]*>/i;

function isFormatted(payload: VisualElementPayload): boolean {
  return typeof payload.text === 'string' && (Boolean(payload.isRichHtml) || FORMATTING_TAG_RE.test(payload.text));
}

function textPieces(html: string): { doc: Document; nodes: Text[] } {
  const doc = new DOMParser().parseFromString('<div id="root">' + html + '</div>', 'text/html');
  const root = doc.getElementById('root')!;
  const walker = doc.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes: Text[] = [];
  for (let n = walker.nextNode(); n; n = walker.nextNode()) nodes.push(n as Text);
  return { doc, nodes };
}

function htmlToPlainText(html: string): string {
  return textPieces(html)
    .nodes.map((n) => n.data.trim())
    .filter(Boolean)
    .join(' ');
}

function plainTextIntoHtml(html: string, text: string): string {
  const { doc, nodes } = textPieces(html);
  const filled = nodes.filter((n) => n.data.trim());
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (filled.length === 0) return text;
  let i = 0;
  filled.forEach((node, idx) => {
    const last = idx === filled.length - 1;
    const count = last ? words.length - i : node.data.trim().split(/\s+/).length;
    const part = words.slice(i, i + Math.max(0, count)).join(' ');
    i += Math.max(0, count);
    const lead = node.data.match(/^\s*/)?.[0] ?? '';
    const trail = node.data.match(/\s*$/)?.[0] ?? '';
    node.data = part ? lead + part + trail : '';
  });
  return doc.getElementById('root')!.innerHTML;
}

export function VisualTypographyPanel({
  payload,
  computed,
  customFontNames,
  viewport,
  onChangeViewport,
  onPatch,
}: {
  payload: VisualElementPayload;
  computed?: Record<string, string>;
  customFontNames: string[];
  viewport: 'desktop' | 'tablet' | 'mobile';
  onChangeViewport: (vp: 'desktop' | 'tablet' | 'mobile') => void;
  onPatch: (patch: Partial<VisualElementPayload>) => void;
}) {
  const [moreOpen, setMoreOpen] = useState(false);
  const [rgbDraft, setRgbDraft] = useState('');
  // What the admin is typing in the Text box (plain words), kept while the box has focus.
  const [plainDraft, setPlainDraft] = useState<string | null>(null);
  const typo: ElementTypography = payload.typography || {};

  const updateTypo = (patch: Partial<ElementTypography>) => {
    onPatch({ typography: { ...typo, ...patch } });
  };

  const activeFont = typo.fontFamily || computed?.fontFamily || 'Plus Jakarta Sans';
  const supportedWeights = getWeightsForFont(activeFont);

  // Font size parsing for active responsive viewport
  const rawSize =
    typo.fontSize?.[viewport] ||
    (viewport === 'desktop' ? computed?.fontSize : '') ||
    '16px';
  const sizeMatch = rawSize.match(/^(-?\d*\.?\d+)\s*(px|rem|em)?$/i);
  const sizeNum = sizeMatch ? parseFloat(sizeMatch[1]) : 16;
  const sizeUnit = (sizeMatch?.[2] as 'px' | 'rem' | 'em') || 'px';

  const setResponsiveSize = (num: number, unit: 'px' | 'rem' | 'em') => {
    const safeNum = Math.max(0.5, Math.round(num * 100) / 100);
    updateTypo({
      fontSize: {
        ...(typo.fontSize || {}),
        [viewport]: `${safeNum}${unit}`,
      },
    });
  };

  const stepDelta = sizeUnit === 'px' ? 2 : 0.1;

  const activeColorHex =
    (typo.color && typo.color.startsWith('#') ? typo.color : null) ||
    (computed?.color ? rgbStringToHex(computed.color) : null) ||
    '#FFFFFF';

  return (
    <div className="space-y-4 text-xs">
      {/* Direct Text Input (synced alongside inline editing) */}
      <div>
        <div className="flex items-center justify-between mb-1">
          <label className={labelCls}>Text</label>
          {isFormatted(payload) && (
            <span className="text-[10px] text-[#5A3B8C]">Has formatting</span>
          )}
        </div>
        <textarea
          rows={3}
          value={
            plainDraft ??
            (isFormatted(payload) ? htmlToPlainText(payload.text ?? '') : payload.text ?? '')
          }
          onFocus={() =>
            setPlainDraft(isFormatted(payload) ? htmlToPlainText(payload.text ?? '') : payload.text ?? '')
          }
          onBlur={() => setPlainDraft(null)}
          onChange={(e) => {
            setPlainDraft(e.target.value);
            if (isFormatted(payload)) {
              onPatch({ text: plainTextIntoHtml(payload.text ?? '', e.target.value), isRichHtml: true });
            } else {
              onPatch({ text: e.target.value, isRichHtml: false });
            }
          }}
          placeholder="Type here, or click the text on the page and type there"
          className={inputCls}
        />
      </div>

      {/* Font Family & Weight */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={labelCls}>Font</label>
          <select
            value={typo.fontFamily || ''}
            onChange={(e) => {
              const nextFont = e.target.value;
              const validWeights = getWeightsForFont(nextFont || activeFont);
              const keepWeight =
                typo.fontWeight && validWeights.some((w) => w.value === typo.fontWeight)
                  ? typo.fontWeight
                  : undefined;
              updateTypo({
                fontFamily: nextFont || undefined,
                fontWeight: keepWeight,
              });
            }}
            className={inputCls}
          >
            <option value="">Default ({computed?.fontFamily || 'Theme Font'})</option>
            <optgroup label="Modern Sans & Serif">
              {FONT_CATALOG.map((f) => (
                <option key={f.name} value={f.name}>
                  {f.name}
                </option>
              ))}
            </optgroup>
            {customFontNames.length > 0 && (
              <optgroup label="Custom Configured Fonts">
                {customFontNames.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </optgroup>
            )}
          </select>
        </div>

        <div>
          <label className={labelCls}>Boldness</label>
          <select
            value={typo.fontWeight || ''}
            onChange={(e) => updateTypo({ fontWeight: e.target.value || undefined })}
            className={inputCls}
          >
            <option value="">Default ({computed?.fontWeight || '400'})</option>
            {supportedWeights.map((w) => (
              <option key={w.value} value={w.value}>
                {w.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Responsive Font Size Controls */}
      <div className="p-3 rounded-xl bg-[#F8F6FC] border border-[#DCD5F0] space-y-2.5">
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold text-[#433A63]">Size</label>
          <div className="inline-flex rounded-lg bg-white border border-[#DCD5F0] p-0.5">
            {(['desktop', 'tablet', 'mobile'] as const).map((vp) => (
              <button
                key={vp}
                type="button"
                onClick={() => onChangeViewport(vp)}
                className={`px-2 py-0.5 rounded text-[10px] font-semibold capitalize cursor-pointer ${
                  viewport === vp
                    ? 'bg-[#5A3B8C] text-[#171133]'
                    : 'text-[#625985] hover:text-[#171133]'
                }`}
              >
                {vp}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-1.5 min-w-0">
          <button
            type="button"
            onClick={() => setResponsiveSize(sizeNum - stepDelta, sizeUnit)}
            title="Decrease font size"
            className="p-1.5 rounded-lg bg-[#F2EEF9] hover:bg-[#5A3B8C] hover:text-white text-[#171133] border border-[#DCD5F0] cursor-pointer shrink-0"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          <input
            type="number"
            step={sizeUnit === 'px' ? 1 : 0.1}
            value={Number.isFinite(sizeNum) ? sizeNum : 16}
            onChange={(e) => setResponsiveSize(Number(e.target.value) || 16, sizeUnit)}
            className="min-w-0 w-16 flex-1 px-2 py-1.5 rounded-lg bg-white border border-[#DCD5F0] text-xs text-[#171133] text-center font-mono"
          />
          <button
            type="button"
            onClick={() => setResponsiveSize(sizeNum + stepDelta, sizeUnit)}
            title="Increase font size"
            className="p-1.5 rounded-lg bg-[#F2EEF9] hover:bg-[#5A3B8C] hover:text-white text-[#171133] border border-[#DCD5F0] cursor-pointer shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
          <select
            value={sizeUnit}
            onChange={(e) => setResponsiveSize(sizeNum, e.target.value as 'px' | 'rem' | 'em')}
            className="px-1.5 py-1.5 rounded-lg bg-white border border-[#DCD5F0] text-xs text-[#433A63] shrink-0"
          >
            <option value="px">px</option>
            <option value="rem">rem</option>
            <option value="em">em</option>
          </select>
        </div>
      </div>

      {/* Text Alignment */}
      <div>
        <label className={labelCls}>Line up text</label>
        <div className="grid grid-cols-4 gap-1.5">
          {(
            [
              { val: 'left', icon: AlignLeft, label: 'Left' },
              { val: 'center', icon: AlignCenter, label: 'Center' },
              { val: 'right', icon: AlignRight, label: 'Right' },
              { val: 'justify', icon: AlignJustify, label: 'Justify' },
            ] as const
          ).map((a) => {
            const Icon = a.icon;
            const active = typo.textAlign === a.val;
            return (
              <button
                key={a.val}
                type="button"
                onClick={() =>
                  updateTypo({ textAlign: active ? undefined : a.val })
                }
                title={a.label}
                className={`py-2 rounded-lg border flex items-center justify-center cursor-pointer ${
                  active
                    ? 'bg-gradient-to-r from-[#5A3B8C] to-[#8B7CC7] border-[#C9C2E3]/50 text-white'
                    : 'bg-[#F8F6FC] border-[#DCD5F0] text-[#433A63] hover:border-[#7C63BA]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
              </button>
            );
          })}
        </div>
      </div>

      {/* Text Color (Simple Swatches + Picker + HEX) */}
      <div className="p-3 rounded-xl bg-[#F8F6FC] border border-[#DCD5F0] space-y-2.5">
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold text-[#433A63]">Colour</label>
          {(typo.color || typo.gradientText) && (
            <button
              type="button"
              onClick={() => updateTypo({ color: undefined, gradientText: undefined })}
              className="text-[10px] text-[#5A3B8C] hover:text-[#171133] inline-flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" /> Reset
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <input
            type="color"
            value={activeColorHex}
            onChange={(e) => {
              const hex = e.target.value.toUpperCase();
              updateTypo({ color: hex, gradientText: undefined });
              setRgbDraft(hexToRgbString(hex));
            }}
            className="h-8 w-10 rounded bg-transparent border border-[#DCD5F0] cursor-pointer shrink-0"
          />
          <input
            type="text"
            value={typo.color || ''}
            onChange={(e) => {
              const val = e.target.value;
              updateTypo({ color: val || undefined, gradientText: undefined });
              if (val.startsWith('#')) setRgbDraft(hexToRgbString(val));
            }}
            placeholder="#FFFFFF"
            className={inputCls}
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {COLOR_PRESETS.slice(0, 8).map((hex) => (
            <button
              key={hex}
              type="button"
              onClick={() => {
                updateTypo({ color: hex, gradientText: undefined });
                setRgbDraft(hexToRgbString(hex));
              }}
              style={{ backgroundColor: hex }}
              title={hex}
              className={`w-5 h-5 rounded-full border cursor-pointer transition-transform hover:scale-110 ${
                typo.color === hex ? 'border-white ring-2 ring-[#8B7CC7]' : 'border-[#DCD5F0]'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Expandable Advanced Typography */}
      <div className="rounded-xl bg-[#F8F6FC] border border-[#DCD5F0]">
        <button
          type="button"
          onClick={() => setMoreOpen((v) => !v)}
          className="w-full px-3 py-2.5 flex items-center justify-between text-xs font-semibold text-[#433A63] hover:text-[#171133] cursor-pointer"
        >
          <span>More text options</span>
          {moreOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
        </button>

        {moreOpen && (
          <div className="p-3 pt-2 border-t border-[#E2DCF3] space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[10px] text-[#625985] mb-1">Font Style</label>
                <select
                  value={typo.fontStyle || ''}
                  onChange={(e) => updateTypo({ fontStyle: e.target.value || undefined })}
                  className={inputCls}
                >
                  <option value="">Default</option>
                  <option value="normal">Normal</option>
                  <option value="italic">Italic</option>
                  <option value="oblique">Oblique</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] text-[#625985] mb-1">RGB Color</label>
                <input
                  type="text"
                  value={rgbDraft || (typo.color ? hexToRgbString(typo.color) : '')}
                  onChange={(e) => {
                    const val = e.target.value;
                    setRgbDraft(val);
                    const hex = rgbStringToHex(val);
                    if (hex) {
                      updateTypo({ color: hex, gradientText: undefined });
                    }
                  }}
                  placeholder="rgb(255,255,255)"
                  className={inputCls}
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] text-[#625985] mb-1">Gradient Text</label>
              <select
                value={typo.gradientText || ''}
                onChange={(e) =>
                  updateTypo({
                    gradientText: e.target.value || undefined,
                    color: e.target.value ? undefined : typo.color,
                  })
                }
                className={inputCls}
              >
                <option value="">Solid Color (No Gradient)</option>
                {GRADIENT_PRESETS.map((gp) => (
                  <option key={gp.label} value={gp.val}>
                    {gp.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-[10px] text-[#625985] mb-1">Line Height</label>
                <input
                  type="text"
                  value={typo.lineHeight || ''}
                  onChange={(e) => updateTypo({ lineHeight: e.target.value || undefined })}
                  placeholder="1.4"
                  className={inputCls}
                />
              </div>
              <div>
                <label className="block text-[10px] text-[#625985] mb-1">Letter Spacing</label>
                <input
                  type="text"
                  value={typo.letterSpacing || ''}
                  onChange={(e) => updateTypo({ letterSpacing: e.target.value || undefined })}
                  placeholder="0.02em"
                  className={inputCls}
                />
              </div>
              <div>
                <label className="block text-[10px] text-[#625985] mb-1">Word Spacing</label>
                <input
                  type="text"
                  value={typo.wordSpacing || ''}
                  onChange={(e) => updateTypo({ wordSpacing: e.target.value || undefined })}
                  placeholder="2px"
                  className={inputCls}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[10px] text-[#625985] mb-1">Text Transform</label>
                <select
                  value={typo.textTransform || ''}
                  onChange={(e) => updateTypo({ textTransform: e.target.value || undefined })}
                  className={inputCls}
                >
                  <option value="">Default</option>
                  <option value="none">None</option>
                  <option value="uppercase">UPPERCASE</option>
                  <option value="lowercase">lowercase</option>
                  <option value="capitalize">Capitalize</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] text-[#625985] mb-1">Decoration</label>
                <select
                  value={typo.textDecoration || ''}
                  onChange={(e) => updateTypo({ textDecoration: e.target.value || undefined })}
                  className={inputCls}
                >
                  <option value="">Default</option>
                  <option value="none">None</option>
                  <option value="underline">Underline</option>
                  <option value="line-through">Strikethrough</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[10px] text-[#625985] mb-1">Text Shadow</label>
              <select
                value={typo.textShadow || ''}
                onChange={(e) => updateTypo({ textShadow: e.target.value || undefined })}
                className={inputCls}
              >
                <option value="">None</option>
                <option value="0 2px 10px rgba(0,0,0,0.45)">Soft Drop</option>
                <option value="0 0 20px rgba(139,124,199,0.75)">Violet Glow</option>
                <option value="0 4px 18px rgba(0,0,0,0.8)">Deep Contrast</option>
              </select>
            </div>

            <div>
              <div className="flex items-center justify-between text-[10px] text-[#625985] mb-1">
                <span>Text Opacity</span>
                <span>{typo.opacity ?? '1'}</span>
              </div>
              <input
                type="range"
                min="0.1"
                max="1"
                step="0.05"
                value={Number(typo.opacity || 1)}
                onChange={(e) => updateTypo({ opacity: e.target.value })}
                className="w-full accent-[#8B7CC7]"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
