import { useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import type { ElementDesign, VisualElementPayload } from '../../types/visual';
import { MediaUrlField, inputCls, labelCls } from './AdminUi';

export function VisualDesignPanel({
  elementType,
  payload,
  mode,
  onPatch,
}: {
  elementType: string;
  payload: VisualElementPayload;
  mode: 'design' | 'media';
  onPatch: (patch: Partial<VisualElementPayload>) => void;
}) {
  const [openAcc, setOpenAcc] = useState<'spacing' | 'background' | 'border' | 'visibility' | null>(
    'spacing'
  );
  const d: ElementDesign = payload.design || {};
  const updateDesign = (patch: Partial<ElementDesign>) => {
    onPatch({ design: { ...d, ...patch } });
  };

  if (mode === 'media') {
    if (elementType === 'image' || elementType === 'video') {
      return (
        <div className="space-y-4 text-xs">
          <MediaUrlField
            label={elementType === 'video' ? 'Video Source URL' : 'Replace / Upload Image'}
            value={payload.src || ''}
            onChange={(url) => onPatch({ src: url })}
            filterType={elementType === 'video' ? 'video' : 'image'}
          />

          {elementType === 'image' && (
            <div>
              <label className={labelCls}>Alt Text (Accessibility &amp; SEO)</label>
              <input
                type="text"
                value={payload.alt || ''}
                onChange={(e) => onPatch({ alt: e.target.value })}
                placeholder="Describe this image..."
                className={inputCls}
              />
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Width</label>
              <input
                type="text"
                value={d.width || ''}
                onChange={(e) => updateDesign({ width: e.target.value || undefined })}
                placeholder="auto or 100%"
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Height</label>
              <input
                type="text"
                value={d.height || ''}
                onChange={(e) => updateDesign({ height: e.target.value || undefined })}
                placeholder="auto or 320px"
                className={inputCls}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>How the image fills its box</label>
              <select
                value={payload.objectFit || ''}
                onChange={(e) => onPatch({ objectFit: e.target.value || undefined })}
                className={inputCls}
              >
                <option value="">Default</option>
                <option value="cover">Cover</option>
                <option value="contain">Contain</option>
                <option value="fill">Fill</option>
                <option value="scale-down">Scale Down</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Crop / Focal Position</label>
              <select
                value={payload.objectPosition || ''}
                onChange={(e) => onPatch({ objectPosition: e.target.value || undefined })}
                className={inputCls}
              >
                <option value="">Center</option>
                <option value="top">Top</option>
                <option value="bottom">Bottom</option>
                <option value="left">Left</option>
                <option value="right">Right</option>
              </select>
            </div>
          </div>

          <div>
            <label className={labelCls}>Border Radius</label>
            <input
              type="text"
              value={d.borderRadius || ''}
              onChange={(e) => updateDesign({ borderRadius: e.target.value || undefined })}
              placeholder="16px or 9999px"
              className={inputCls}
            />
          </div>
        </div>
      );
    }

    // Button / Link Controls
    return (
      <div className="space-y-4 text-xs">
        <div>
          <label className={labelCls}>Button Text</label>
          <input
            type="text"
            value={payload.text || ''}
            onChange={(e) => onPatch({ text: e.target.value, isRichHtml: false })}
            placeholder="Button label..."
            className={inputCls}
          />
        </div>

        <div>
          <label className={labelCls}>Button goes to</label>
          <input
            type="text"
            value={payload.href || ''}
            onChange={(e) => onPatch({ href: e.target.value })}
            placeholder="/portfolio, https://..., or collab:Topic"
            className={inputCls}
          />
        </div>

        <label className="inline-flex items-center gap-2 text-xs text-[#433A63] cursor-pointer">
          <input
            type="checkbox"
            checked={Boolean(payload.openInNewTab)}
            onChange={(e) => onPatch({ openInNewTab: e.target.checked })}
          />
          <span>Open link in New Tab</span>
        </label>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelCls}>Button Preset</label>
            <select
              value={payload.buttonType || ''}
              onChange={(e) => {
                const bt = e.target.value;
                if (bt === 'primary') {
                  onPatch({
                    buttonType: bt,
                    design: {
                      ...d,
                      backgroundGradient: 'linear-gradient(90deg, #5A3B8C, #8B7CC7)',
                      borderStyle: 'none',
                      borderRadius: '9999px',
                    },
                  });
                } else if (bt === 'outline') {
                  onPatch({
                    buttonType: bt,
                    design: {
                      ...d,
                      backgroundColor: 'transparent',
                      backgroundGradient: undefined,
                      borderWidth: '1px',
                      borderStyle: 'solid',
                      borderColor: '#8B7CC7',
                    },
                  });
                } else {
                  onPatch({ buttonType: bt || undefined });
                }
              }}
              className={inputCls}
            >
              <option value="">Theme Default</option>
              <option value="primary">Primary Violet</option>
              <option value="outline">Violet Outline</option>
              <option value="ghost">Ghost</option>
              <option value="custom">Custom Colors</option>
            </select>
          </div>
          <div>
            <label className={labelCls}>Hover Effect</label>
            <select
              value={d.hoverAnimation || ''}
              onChange={(e) => updateDesign({ hoverAnimation: e.target.value || undefined })}
              className={inputCls}
            >
              <option value="">Default</option>
              <option value="none">None</option>
              <option value="lift">Lift Up</option>
              <option value="scale">Scale Up</option>
              <option value="glow">Violet Glow</option>
            </select>
          </div>
        </div>

        <div>
          <label className={labelCls}>Hover Background Color</label>
          <input
            type="text"
            value={d.hoverBackground || ''}
            onChange={(e) => updateDesign({ hoverBackground: e.target.value || undefined })}
            placeholder="#8B7CC7"
            className={inputCls}
          />
        </div>
      </div>
    );
  }

  const toggle = (key: 'spacing' | 'background' | 'border' | 'visibility') =>
    setOpenAcc((cur) => (cur === key ? null : key));

  return (
    <div className="space-y-2.5 text-xs">
      {/* 1. Spacing */}
      <div className="rounded-xl bg-[#F8F6FC] border border-[#DCD5F0]">
        <button
          type="button"
          onClick={() => toggle('spacing')}
          className="w-full px-3.5 py-2.5 flex items-center justify-between font-semibold text-[#433A63] hover:text-[#171133] cursor-pointer"
        >
          <span>Spacing &amp; Size</span>
          {openAcc === 'spacing' ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
        </button>
        {openAcc === 'spacing' && (
          <div className="p-3.5 pt-2 border-t border-[#E2DCF3] space-y-3">
            <div>
              <label className="block text-[10px] text-[#625985] mb-1">
                Margin (Top / Right / Bottom / Left)
              </label>
              <div className="grid grid-cols-4 gap-1.5">
                {(['marginTop', 'marginRight', 'marginBottom', 'marginLeft'] as const).map((k) => (
                  <input
                    key={k}
                    type="text"
                    value={d[k] || ''}
                    onChange={(e) => updateDesign({ [k]: e.target.value || undefined })}
                    placeholder={k.replace('margin', '')[0]}
                    className={inputCls}
                  />
                ))}
              </div>
            </div>

            <div>
              <label className="block text-[10px] text-[#625985] mb-1">
                Padding (Top / Right / Bottom / Left)
              </label>
              <div className="grid grid-cols-4 gap-1.5">
                {(['paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft'] as const).map((k) => (
                  <input
                    key={k}
                    type="text"
                    value={d[k] || ''}
                    onChange={(e) => updateDesign({ [k]: e.target.value || undefined })}
                    placeholder={k.replace('padding', '')[0]}
                    className={inputCls}
                  />
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[10px] text-[#625985] mb-1">Width</label>
                <input
                  type="text"
                  value={d.width || ''}
                  onChange={(e) => updateDesign({ width: e.target.value || undefined })}
                  placeholder="auto / 100%"
                  className={inputCls}
                />
              </div>
              <div>
                <label className="block text-[10px] text-[#625985] mb-1">Height</label>
                <input
                  type="text"
                  value={d.height || ''}
                  onChange={(e) => updateDesign({ height: e.target.value || undefined })}
                  placeholder="auto / 320px"
                  className={inputCls}
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 2. Background */}
      <div className="rounded-xl bg-[#F8F6FC] border border-[#DCD5F0]">
        <button
          type="button"
          onClick={() => toggle('background')}
          className="w-full px-3.5 py-2.5 flex items-center justify-between font-semibold text-[#433A63] hover:text-[#171133] cursor-pointer"
        >
          <span>Background</span>
          {openAcc === 'background' ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
        </button>
        {openAcc === 'background' && (
          <div className="p-3.5 pt-2 border-t border-[#E2DCF3] space-y-3">
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={d.backgroundColor && d.backgroundColor.startsWith('#') ? d.backgroundColor : '#171133'}
                onChange={(e) =>
                  updateDesign({ backgroundColor: e.target.value, backgroundGradient: undefined })
                }
                className="h-8 w-10 rounded bg-transparent border border-[#DCD5F0] cursor-pointer"
              />
              <input
                type="text"
                value={d.backgroundColor || ''}
                onChange={(e) =>
                  updateDesign({
                    backgroundColor: e.target.value || undefined,
                    backgroundGradient: undefined,
                  })
                }
                placeholder="#2A1E4D or rgba..."
                className={inputCls}
              />
            </div>

            <div>
              <label className="block text-[10px] text-[#625985] mb-1">Gradient</label>
              <input
                type="text"
                value={d.backgroundGradient || ''}
                onChange={(e) => updateDesign({ backgroundGradient: e.target.value || undefined })}
                placeholder="linear-gradient(135deg, #2A1E4D, #0E0B1D)"
                className={inputCls}
              />
            </div>

            <MediaUrlField
              label="Background Image"
              value={d.backgroundImage || ''}
              onChange={(url) => updateDesign({ backgroundImage: url || undefined })}
              filterType="image"
            />

            <div>
              <div className="flex justify-between text-[10px] text-[#625985] mb-1">
                <span>Opacity</span>
                <span>{d.backgroundOpacity ?? '1'}</span>
              </div>
              <input
                type="range"
                min="0.05"
                max="1"
                step="0.05"
                value={Number(d.backgroundOpacity || 1)}
                onChange={(e) => updateDesign({ backgroundOpacity: e.target.value })}
                className="w-full accent-[#8B7CC7]"
              />
            </div>
          </div>
        )}
      </div>

      {/* 3. Border */}
      <div className="rounded-xl bg-[#F8F6FC] border border-[#DCD5F0]">
        <button
          type="button"
          onClick={() => toggle('border')}
          className="w-full px-3.5 py-2.5 flex items-center justify-between font-semibold text-[#433A63] hover:text-[#171133] cursor-pointer"
        >
          <span>Border &amp; Radius</span>
          {openAcc === 'border' ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
        </button>
        {openAcc === 'border' && (
          <div className="p-3.5 pt-2 border-t border-[#E2DCF3] space-y-3">
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-[10px] text-[#625985] mb-1">Width</label>
                <input
                  type="text"
                  value={d.borderWidth || ''}
                  onChange={(e) => updateDesign({ borderWidth: e.target.value || undefined })}
                  placeholder="1px"
                  className={inputCls}
                />
              </div>
              <div>
                <label className="block text-[10px] text-[#625985] mb-1">Style</label>
                <select
                  value={d.borderStyle || ''}
                  onChange={(e) => updateDesign({ borderStyle: e.target.value || undefined })}
                  className={inputCls}
                >
                  <option value="">Default</option>
                  <option value="none">None</option>
                  <option value="solid">Solid</option>
                  <option value="dashed">Dashed</option>
                  <option value="dotted">Dotted</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] text-[#625985] mb-1">Radius</label>
                <input
                  type="text"
                  value={d.borderRadius || ''}
                  onChange={(e) => updateDesign({ borderRadius: e.target.value || undefined })}
                  placeholder="16px"
                  className={inputCls}
                />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={d.borderColor && d.borderColor.startsWith('#') ? d.borderColor : '#8B7CC7'}
                onChange={(e) => updateDesign({ borderColor: e.target.value })}
                className="h-8 w-10 rounded bg-transparent border border-[#DCD5F0] cursor-pointer"
              />
              <input
                type="text"
                value={d.borderColor || ''}
                onChange={(e) => updateDesign({ borderColor: e.target.value || undefined })}
                placeholder="#8B7CC7"
                className={inputCls}
              />
            </div>
          </div>
        )}
      </div>

      {/* 4. Visibility */}
      <div className="rounded-xl bg-[#F8F6FC] border border-[#DCD5F0]">
        <button
          type="button"
          onClick={() => toggle('visibility')}
          className="w-full px-3.5 py-2.5 flex items-center justify-between font-semibold text-[#433A63] hover:text-[#171133] cursor-pointer"
        >
          <span>Visibility</span>
          {openAcc === 'visibility' ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
        </button>
        {openAcc === 'visibility' && (
          <div className="p-3.5 pt-2 border-t border-[#E2DCF3] space-y-2.5">
            <label className="flex items-center gap-2 text-xs text-[#433A63] cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(d.hidden)}
                onChange={(e) => updateDesign({ hidden: e.target.checked })}
              />
              <span>Hide this element completely</span>
            </label>
            <div className="grid grid-cols-3 gap-2 pt-1">
              <label className="inline-flex items-center gap-1.5 text-[11px] text-[#433A63] cursor-pointer">
                <input
                  type="checkbox"
                  checked={d.desktopVisible !== false}
                  onChange={(e) => updateDesign({ desktopVisible: e.target.checked })}
                />
                <span>Desktop</span>
              </label>
              <label className="inline-flex items-center gap-1.5 text-[11px] text-[#433A63] cursor-pointer">
                <input
                  type="checkbox"
                  checked={d.tabletVisible !== false}
                  onChange={(e) => updateDesign({ tabletVisible: e.target.checked })}
                />
                <span>Tablet</span>
              </label>
              <label className="inline-flex items-center gap-1.5 text-[11px] text-[#433A63] cursor-pointer">
                <input
                  type="checkbox"
                  checked={d.mobileVisible !== false}
                  onChange={(e) => updateDesign({ mobileVisible: e.target.checked })}
                />
                <span>Mobile</span>
              </label>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
