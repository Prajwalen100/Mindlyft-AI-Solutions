import { useState } from 'react';
import { Plus, RotateCcw, Save, Send, Trash2 } from 'lucide-react';
import { DEFAULT_GLOBAL_DESIGN, THEME_COLOR_SLOTS, type GlobalDesignSettings } from '../../types/visual';
import { FONT_CATALOG } from '../../utils/fontCatalog';
import { inputCls, labelCls } from './AdminUi';

export function GlobalDesignPanel({
  design,
  onChange,
  onSave,
  saving,
  compact = false,
}: {
  design: GlobalDesignSettings;
  onChange: (next: GlobalDesignSettings) => void;
  onSave: (publishNow: boolean) => void;
  saving?: boolean;
  compact?: boolean;
}) {
  const [newFontName, setNewFontName] = useState('');
  const [newFontUrl, setNewFontUrl] = useState('');

  const addCustomFont = () => {
    if (!newFontName.trim() || !newFontUrl.trim()) return;
    onChange({
      ...design,
      customFonts: [
        ...(design.customFonts || []),
        { name: newFontName.trim(), url: newFontUrl.trim() },
      ],
    });
    setNewFontName('');
    setNewFontUrl('');
  };

  const fontOptions = [
    ...FONT_CATALOG.map((f) => f.name),
    ...(design.customFonts || []).map((f) => f.name),
  ];

  return (
    <div className="space-y-4 text-xs">
      <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#DCD5F0]">
        <div>
          <div className="font-display font-bold text-sm text-[#171133]">
            Global Typography &amp; Design System
          </div>
          <p className="text-[11px] text-[#625985]">
            Updates elements using global defaults; custom element overrides stay intact.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onChange(DEFAULT_GLOBAL_DESIGN)}
          title="Reset to MindLyft defaults"
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#F2EEF9] hover:bg-[#5A3B8C] hover:text-white hover:text-white text-[11px] text-[#433A63] cursor-pointer"
        >
          <RotateCcw className="w-3 h-3" /> Reset
        </button>
      </div>

      {/* Global Font Families */}
      <div className={`grid ${compact ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'} gap-3`}>
        <div>
          <label className={labelCls}>Font for headlines</label>
          <select
            value={design.headingFont || design.primaryFont}
            onChange={(e) =>
              onChange({ ...design, headingFont: e.target.value, primaryFont: e.target.value })
            }
            className={inputCls}
          >
            {fontOptions.map((fn) => (
              <option key={fn} value={fn}>
                {fn}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelCls}>Font for normal text</label>
          <select
            value={design.bodyFont || design.secondaryFont}
            onChange={(e) =>
              onChange({ ...design, bodyFont: e.target.value, secondaryFont: e.target.value })
            }
            className={inputCls}
          >
            {fontOptions.map((fn) => (
              <option key={fn} value={fn}>
                {fn}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Heading & Paragraph Scale */}
      <div className="p-3 rounded-xl bg-[#F8F6FC] border border-[#DCD5F0] space-y-2.5">
        <div className="font-semibold text-[#433A63]">Type Scale (H1 – H6 &amp; Paragraph)</div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-[10px] text-[#625985] mb-1">Paragraph Size</label>
            <input
              type="text"
              value={design.paragraphSize}
              onChange={(e) => onChange({ ...design, paragraphSize: e.target.value })}
              placeholder="16px"
              className={inputCls}
            />
          </div>
          <div>
            <label className="block text-[10px] text-[#625985] mb-1">Default Weight</label>
            <select
              value={design.defaultFontWeight}
              onChange={(e) => onChange({ ...design, defaultFontWeight: e.target.value })}
              className={inputCls}
            >
              <option value="">Theme Default</option>
              <option value="300">Light (300)</option>
              <option value="400">Regular (400)</option>
              <option value="500">Medium (500)</option>
              <option value="600">Semi Bold (600)</option>
              <option value="700">Bold (700)</option>
            </select>
          </div>
          {(['h1Size', 'h2Size', 'h3Size', 'h4Size', 'h5Size', 'h6Size'] as const).map((key, idx) => (
            <div key={key}>
              <label className="block text-[10px] text-[#625985] mb-1">H{idx + 1} Size</label>
              <input
                type="text"
                value={design[key]}
                onChange={(e) => onChange({ ...design, [key]: e.target.value })}
                placeholder={`H${idx + 1} size (e.g. ${[48, 36, 28, 22, 18, 16][idx]}px)`}
                className={inputCls}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Colors */}
      <div className="p-3 rounded-xl bg-[#F8F6FC] border border-[#DCD5F0] space-y-2.5">
        <div className="font-semibold text-[#433A63]">Text colours</div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-[10px] text-[#625985] mb-1">Primary Text Color</label>
            <div className="flex items-center gap-1.5">
              <input
                type="color"
                value={design.primaryTextColor?.startsWith('#') ? design.primaryTextColor : '#FFFFFF'}
                onChange={(e) => onChange({ ...design, primaryTextColor: e.target.value.toUpperCase() })}
                className="h-8 w-8 rounded bg-transparent border border-[#DCD5F0] cursor-pointer shrink-0"
              />
              <input
                type="text"
                value={design.primaryTextColor}
                onChange={(e) => onChange({ ...design, primaryTextColor: e.target.value })}
                placeholder="#FFFFFF"
                className={inputCls}
              />
            </div>
          </div>
          <div>
            <label className="block text-[10px] text-[#625985] mb-1">Secondary Text Color</label>
            <div className="flex items-center gap-1.5">
              <input
                type="color"
                value={design.secondaryTextColor?.startsWith('#') ? design.secondaryTextColor : '#C9C2E3'}
                onChange={(e) => onChange({ ...design, secondaryTextColor: e.target.value.toUpperCase() })}
                className="h-8 w-8 rounded bg-transparent border border-[#DCD5F0] cursor-pointer shrink-0"
              />
              <input
                type="text"
                value={design.secondaryTextColor}
                onChange={(e) => onChange({ ...design, secondaryTextColor: e.target.value })}
                placeholder="#C9C2E3"
                className={inputCls}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Website colours */}
      <div className="p-3 rounded-xl bg-[#F8F6FC] border border-[#DCD5F0] space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <div className="font-semibold text-[#433A63]">Website colours</div>
            <p className="text-[11px] text-[#625985]">Changes every page that uses the colour.</p>
          </div>
          <button
            type="button"
            onClick={() =>
              onChange({
                ...design,
                themeColors: Object.fromEntries(THEME_COLOR_SLOTS.map((s) => [s.key, s.original])) as GlobalDesignSettings['themeColors'],
              })
            }
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-[#DCD5F0] hover:border-[#5A3B8C] text-[11px] text-[#433A63] cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" /> Original colours
          </button>
        </div>
        <div className={`grid gap-2 ${compact ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'}`}>
          {THEME_COLOR_SLOTS.map((slot) => {
            const raw = design.themeColors?.[slot.key] || '';
            const current = slot.key === 'surface' && raw.toUpperCase() === '#171133' ? slot.original : raw || slot.original;
            const isHex = /^#[0-9a-f]{6}$/i.test(current);
            const setColor = (value: string) =>
              onChange({ ...design, themeColors: { ...design.themeColors, [slot.key]: value } });
            return (
              <div key={slot.key} className="flex items-center gap-2 p-2 rounded-lg bg-white border border-[#E7E2F4]">
                <input
                  type="color"
                  aria-label={slot.label}
                  value={isHex ? current : slot.original}
                  onChange={(e) => setColor(e.target.value.toUpperCase())}
                  className="h-9 w-9 rounded bg-transparent border border-[#DCD5F0] cursor-pointer shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <div className="text-[12px] font-semibold text-[#171133]">{slot.label}</div>
                  <div className="text-[10.5px] text-[#625985] leading-snug">{slot.hint}</div>
                </div>
                {current.toUpperCase() !== slot.original ? (
                  <button
                    type="button"
                    title="Back to the original colour"
                    onClick={() => setColor(slot.original)}
                    className="p-1.5 rounded-md text-[#625985] hover:bg-[#F2EEF9] cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>

      {/* Global Button, Radius & Spacing */}
      <div className="p-3 rounded-xl bg-[#F8F6FC] border border-[#DCD5F0] space-y-2.5">
        <div className="font-semibold text-[#433A63]">Buttons, Radius &amp; Global Spacing</div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-[10px] text-[#625985] mb-1">Button Background</label>
            <input
              type="text"
              value={design.buttonStyles?.primaryBg || ''}
              onChange={(e) =>
                onChange({
                  ...design,
                  buttonStyles: { ...design.buttonStyles, primaryBg: e.target.value },
                })
              }
              placeholder="linear-gradient(90deg,#5A3B8C,#8B7CC7)"
              className={inputCls}
            />
          </div>
          <div>
            <label className="block text-[10px] text-[#625985] mb-1">Button Text Color</label>
            <input
              type="text"
              value={design.buttonStyles?.primaryText || ''}
              onChange={(e) =>
                onChange({
                  ...design,
                  buttonStyles: { ...design.buttonStyles, primaryText: e.target.value },
                })
              }
              placeholder="#FFFFFF"
              className={inputCls}
            />
          </div>
          <div>
            <label className="block text-[10px] text-[#625985] mb-1">Button Radius</label>
            <input
              type="text"
              value={design.buttonStyles?.borderRadius || ''}
              onChange={(e) =>
                onChange({
                  ...design,
                  buttonStyles: { ...design.buttonStyles, borderRadius: e.target.value },
                })
              }
              placeholder="9999px or 12px"
              className={inputCls}
            />
          </div>
          <div>
            <label className="block text-[10px] text-[#625985] mb-1">Global Card Radius</label>
            <input
              type="text"
              value={design.globalBorderRadius || ''}
              onChange={(e) => onChange({ ...design, globalBorderRadius: e.target.value })}
              placeholder="16px"
              className={inputCls}
            />
          </div>
          <div>
            <label className="block text-[10px] text-[#625985] mb-1">Button Weight</label>
            <select
              value={design.buttonStyles?.fontWeight || ''}
              onChange={(e) =>
                onChange({
                  ...design,
                  buttonStyles: { ...design.buttonStyles, fontWeight: e.target.value },
                })
              }
              className={inputCls}
            >
              <option value="">Theme Default</option>
              <option value="500">Medium (500)</option>
              <option value="600">Semi Bold (600)</option>
              <option value="700">Bold (700)</option>
            </select>
          </div>
          <div>
            <label className="block text-[10px] text-[#625985] mb-1">Global Section Padding</label>
            <input
              type="text"
              value={design.globalSpacing}
              onChange={(e) => onChange({ ...design, globalSpacing: e.target.value })}
              placeholder="e.g. 5rem"
              className={inputCls}
            />
          </div>
        </div>
      </div>

      {/* Custom Web Fonts */}
      <div className="p-3 rounded-xl bg-[#F8F6FC] border border-[#DCD5F0] space-y-2">
        <div className="font-semibold text-[#433A63]">Custom Web Fonts (Google / Licensed CSS)</div>
        {(design.customFonts || []).map((cf, idx) => (
          <div key={cf.name + idx} className="flex items-center justify-between gap-2 text-[11px] bg-white px-2.5 py-1.5 rounded-lg border border-[#DCD5F0]">
            <span className="truncate font-medium text-[#171133]">{cf.name}</span>
            <button
              type="button"
              onClick={() =>
                onChange({
                  ...design,
                  customFonts: design.customFonts.filter((_, i) => i !== idx),
                })
              }
              className="text-rose-600 hover:text-rose-700 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
        <div className="grid grid-cols-1 gap-1.5 pt-1">
          <input
            type="text"
            value={newFontName}
            onChange={(e) => setNewFontName(e.target.value)}
            placeholder="Font Name (e.g. Outfit)"
            className={inputCls}
          />
          <div className="flex gap-1.5">
            <input
              type="url"
              value={newFontUrl}
              onChange={(e) => setNewFontUrl(e.target.value)}
              placeholder="https://fonts.googleapis.com/css2?family=Outfit..."
              className={inputCls}
            />
            <button
              type="button"
              onClick={addCustomFont}
              className="px-2.5 py-1.5 rounded-xl bg-[#F2EEF9] hover:bg-[#5A3B8C] hover:text-white border border-[#DCD5F0] text-[#171133] cursor-pointer shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      <div className="flex gap-2 pt-2">
        <button
          type="button"
          disabled={saving}
          onClick={() => onSave(false)}
          className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-semibold text-[#433A63] bg-[#F2EEF9] hover:bg-[#5A3B8C] hover:text-white hover:text-white border border-[#DCD5F0] cursor-pointer"
        >
          <Save className="w-3.5 h-3.5" /> Save Draft
        </button>
        <button
          type="button"
          disabled={saving}
          onClick={() => onSave(true)}
          className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-[#5A3B8C] to-[#8B7CC7] hover:brightness-110 cursor-pointer"
        >
          <Send className="w-3.5 h-3.5" /> Publish Global
        </button>
      </div>
    </div>
  );
}
