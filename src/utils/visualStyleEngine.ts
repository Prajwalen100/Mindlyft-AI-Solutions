import { THEME_COLOR_SLOTS, type GlobalDesignSettings, type VisualElementRecord } from '../types/visual';
import { sanitizeUrl } from './cmsSanitize';
import { ensureFontsLoaded } from './fontCatalog';

function safeCss(val: unknown): string {
  if (typeof val !== 'string') return '';
  const trimmed = val.trim();
  if (!trimmed) return '';
  if (/[{};]|expression\s*\(|javascript:/i.test(trimmed)) return '';
  return trimmed;
}

function escapeAttr(val: string): string {
  return val.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
}

export function buildGlobalDesignCss(gd: GlobalDesignSettings | null | undefined): string {
  if (!gd) return '';
  const rules: string[] = [];

  const bodyFont = safeCss(gd.bodyFont || gd.secondaryFont);
  const headingFont = safeCss(gd.headingFont || gd.primaryFont);
  const primaryFont = safeCss(gd.primaryFont);

  if (bodyFont && bodyFont !== 'Manrope') {
    rules.push(`html, body { font-family: "${escapeAttr(bodyFont)}", system-ui, sans-serif; }`);
  }
  if (headingFont && headingFont !== 'Plus Jakarta Sans') {
    rules.push(
      `h1, h2, h3, h4, h5, h6, .font-display { font-family: "${escapeAttr(headingFont)}", system-ui, sans-serif; }`
    );
  } else if (primaryFont && primaryFont !== 'Plus Jakarta Sans') {
    rules.push(
      `h1, h2, h3, h4, h5, h6, .font-display { font-family: "${escapeAttr(primaryFont)}", system-ui, sans-serif; }`
    );
  }

  const pSize = safeCss(gd.paragraphSize);
  const defWeight = safeCss(gd.defaultFontWeight);
  const primaryColor = safeCss(gd.primaryTextColor);
  const secondaryColor = safeCss(gd.secondaryTextColor);

  const pDecls: string[] = [];
  if (pSize) pDecls.push(`font-size: ${pSize};`);
  if (defWeight) pDecls.push(`font-weight: ${defWeight};`);
  if (secondaryColor) pDecls.push(`color: ${secondaryColor};`);
  if (pDecls.length > 0) {
    rules.push(`main p { ${pDecls.join(' ')} }`);
  }

  if (primaryColor) {
    rules.push(`main h1, main h2, main h3, main h4, main h5, main h6 { color: ${primaryColor}; }`);
  }

  const headings: Array<[string, string]> = [
    ['h1', gd.h1Size],
    ['h2', gd.h2Size],
    ['h3', gd.h3Size],
    ['h4', gd.h4Size],
    ['h5', gd.h5Size],
    ['h6', gd.h6Size],
  ];
  for (const [tag, sz] of headings) {
    const c = safeCss(sz);
    if (c) rules.push(`main ${tag} { font-size: ${c}; }`);
  }

  const btnRules: string[] = [];
  if (safeCss(gd.buttonStyles?.borderRadius)) {
    btnRules.push(`border-radius: ${safeCss(gd.buttonStyles.borderRadius)};`);
  } else if (safeCss(gd.globalBorderRadius)) {
    btnRules.push(`border-radius: ${safeCss(gd.globalBorderRadius)};`);
  }
  if (safeCss(gd.buttonStyles?.fontWeight)) {
    btnRules.push(`font-weight: ${safeCss(gd.buttonStyles.fontWeight)};`);
  }
  if (safeCss(gd.buttonStyles?.paddingX) || safeCss(gd.buttonStyles?.paddingY)) {
    const py = safeCss(gd.buttonStyles?.paddingY) || '0.65rem';
    const px = safeCss(gd.buttonStyles?.paddingX) || '1.4rem';
    btnRules.push(`padding: ${py} ${px};`);
  }
  if (safeCss(gd.buttonStyles?.primaryBg)) {
    btnRules.push(`background: ${safeCss(gd.buttonStyles.primaryBg)};`);
  }
  if (safeCss(gd.buttonStyles?.primaryText)) {
    btnRules.push(`color: ${safeCss(gd.buttonStyles.primaryText)};`);
  }
    if (btnRules.length > 0) {
    rules.push(`main button[class*="bg-gradient"], main a[class*="bg-gradient"] { ${btnRules.join(' ')} }`);
  }

  if (safeCss(gd.themeColors?.background) || safeCss(gd.themeColors?.surface) || safeCss(gd.themeColors?.accent) || safeCss(gd.themeColors?.highlight)) {
    const vars: string[] = [];
    if (safeCss(gd.themeColors?.background)) vars.push(`--cms-color-bg: ${safeCss(gd.themeColors.background)};`);
    if (safeCss(gd.themeColors?.surface)) vars.push(`--cms-color-surface: ${safeCss(gd.themeColors.surface)};`);
    if (safeCss(gd.themeColors?.accent)) vars.push(`--cms-color-accent: ${safeCss(gd.themeColors.accent)};`);
    if (safeCss(gd.themeColors?.highlight)) vars.push(`--cms-color-highlight: ${safeCss(gd.themeColors.highlight)};`);
    if (vars.length > 0) rules.push(`:root { ${vars.join(' ')} }`);
  }

  // Website theme colours: every page's colour classes read these variables.
  const themeVars: string[] = [];
  for (const slot of THEME_COLOR_SLOTS) {
    let value = safeCss(gd.themeColors?.[slot.key]);
    // '#171133' was the old untouched default for the card colour; the site never used it.
    if (slot.key === 'surface' && value.toUpperCase() === '#171133') value = '';
    if (value && value.toUpperCase() !== slot.original) themeVars.push(`${slot.cssVar}: ${value};`);
  }
  if (themeVars.length > 0) rules.push(`:root:root { ${themeVars.join(' ')} }`);

  if (safeCss(gd.globalBorderRadius)) {
    rules.push(`main article, main .rounded-2xl { border-radius: ${safeCss(gd.globalBorderRadius)}; }`);
  }

  if (safeCss(gd.globalSpacing)) {
    rules.push(`main section { padding-top: ${safeCss(gd.globalSpacing)}; padding-bottom: ${safeCss(gd.globalSpacing)}; }`);
  }

  return rules.join('\n');
}

export function buildVisualElementsCss(
  elements: VisualElementRecord[],
  previewViewport?: 'desktop' | 'tablet' | 'mobile'
): string {
  const desktopRules: string[] = [];
  const tabletRules: string[] = [];
  const mobileRules: string[] = [];

  for (const item of elements) {
    const d = item.data || {};
    const sel = `html body [data-cms-id="${escapeAttr(item.elementId)}"]`;

    if (d.deleted || d.design?.hidden) {
      desktopRules.push(`${sel} { display: none !important; }`);
      continue;
    }

    const baseDecls: string[] = [];
    if (typeof d.text === 'string' && d.text.includes('\n') && !d.isRichHtml) {
      baseDecls.push('white-space: pre-line !important;');
    }
    const t = d.typography;
    if (t) {
      if (safeCss(t.fontFamily)) {
        baseDecls.push(`font-family: "${escapeAttr(safeCss(t.fontFamily))}", system-ui, sans-serif !important;`);
      }
      if (safeCss(t.fontSize?.desktop)) {
        baseDecls.push(`font-size: ${safeCss(t.fontSize?.desktop)} !important;`);
      }
      if (safeCss(t.fontWeight)) {
        baseDecls.push(`font-weight: ${safeCss(t.fontWeight)} !important;`);
      }
      if (safeCss(t.fontStyle)) {
        baseDecls.push(`font-style: ${safeCss(t.fontStyle)} !important;`);
      }
      if (safeCss(t.gradientText)) {
        baseDecls.push(
          `background-image: ${safeCss(t.gradientText)} !important; -webkit-background-clip: text !important; background-clip: text !important; color: transparent !important; -webkit-text-fill-color: transparent !important;`
        );
      } else if (safeCss(t.color)) {
        baseDecls.push(
          `color: ${safeCss(t.color)} !important; -webkit-text-fill-color: ${safeCss(t.color)} !important; background-image: none !important; -webkit-background-clip: border-box !important;`
        );
      }
      if (safeCss(t.textAlign)) {
        baseDecls.push(`text-align: ${safeCss(t.textAlign)} !important;`);
        if (item.elementType === 'text' || item.elementType === 'heading') {
          baseDecls.push(`display: block; width: 100%;`);
        }
      }
      if (safeCss(t.lineHeight)) baseDecls.push(`line-height: ${safeCss(t.lineHeight)} !important;`);
      if (safeCss(t.letterSpacing)) baseDecls.push(`letter-spacing: ${safeCss(t.letterSpacing)} !important;`);
      if (safeCss(t.wordSpacing)) baseDecls.push(`word-spacing: ${safeCss(t.wordSpacing)} !important;`);
      if (safeCss(t.textTransform)) baseDecls.push(`text-transform: ${safeCss(t.textTransform)} !important;`);
      if (safeCss(t.textDecoration)) baseDecls.push(`text-decoration: ${safeCss(t.textDecoration)} !important;`);
      if (safeCss(t.textShadow)) baseDecls.push(`text-shadow: ${safeCss(t.textShadow)} !important;`);
      if (safeCss(t.opacity)) baseDecls.push(`opacity: ${safeCss(t.opacity)} !important;`);
    }

    const g = d.design;
    if (g) {
      if (safeCss(g.marginTop)) baseDecls.push(`margin-top: ${safeCss(g.marginTop)} !important;`);
      if (safeCss(g.marginRight)) baseDecls.push(`margin-right: ${safeCss(g.marginRight)} !important;`);
      if (safeCss(g.marginBottom)) baseDecls.push(`margin-bottom: ${safeCss(g.marginBottom)} !important;`);
      if (safeCss(g.marginLeft)) baseDecls.push(`margin-left: ${safeCss(g.marginLeft)} !important;`);
      if (safeCss(g.paddingTop)) baseDecls.push(`padding-top: ${safeCss(g.paddingTop)} !important;`);
      if (safeCss(g.paddingRight)) baseDecls.push(`padding-right: ${safeCss(g.paddingRight)} !important;`);
      if (safeCss(g.paddingBottom)) baseDecls.push(`padding-bottom: ${safeCss(g.paddingBottom)} !important;`);
      if (safeCss(g.paddingLeft)) baseDecls.push(`padding-left: ${safeCss(g.paddingLeft)} !important;`);
      if (safeCss(g.width)) baseDecls.push(`width: ${safeCss(g.width)} !important; max-width: 100%;`);
      if (safeCss(g.height)) baseDecls.push(`height: ${safeCss(g.height)} !important;`);

      if (safeCss(g.backgroundGradient)) {
        baseDecls.push(`background: ${safeCss(g.backgroundGradient)} !important;`);
      } else if (safeCss(g.backgroundColor)) {
        baseDecls.push(`background-color: ${safeCss(g.backgroundColor)} !important; background-image: none !important;`);
      }
      if (safeCss(g.backgroundImage)) {
        const bgUrl = sanitizeUrl(g.backgroundImage);
        if (bgUrl) {
          baseDecls.push(`background-image: url("${escapeAttr(bgUrl)}") !important; background-size: cover !important; background-position: center !important;`);
        }
      }
      if (safeCss(g.backgroundOpacity) && !safeCss(t?.opacity)) {
        baseDecls.push(`opacity: ${safeCss(g.backgroundOpacity)} !important;`);
      }

      if (safeCss(g.borderWidth)) baseDecls.push(`border-width: ${safeCss(g.borderWidth)} !important;`);
      if (safeCss(g.borderStyle) && g.borderStyle !== 'none') {
        baseDecls.push(`border-style: ${safeCss(g.borderStyle)} !important;`);
      }
      if (safeCss(g.borderColor)) baseDecls.push(`border-color: ${safeCss(g.borderColor)} !important;`);
      if (safeCss(g.borderRadius)) baseDecls.push(`border-radius: ${safeCss(g.borderRadius)} !important;`);
      if (typeof g.orderIndex === 'number') baseDecls.push(`order: ${g.orderIndex} !important;`);
    }

    if (safeCss(d.objectFit)) baseDecls.push(`object-fit: ${safeCss(d.objectFit)} !important;`);
    if (safeCss(d.objectPosition)) baseDecls.push(`object-position: ${safeCss(d.objectPosition)} !important;`);

    if (baseDecls.length > 0) {
      desktopRules.push(`${sel} { ${baseDecls.join(' ')} }`);
    }

    // Hover background & animation
    const hoverDecls: string[] = [];
    if (safeCss(g?.hoverBackground)) {
      hoverDecls.push(`background: ${safeCss(g?.hoverBackground)} !important; background-color: ${safeCss(g?.hoverBackground)} !important;`);
    }
    if (g?.hoverAnimation === 'lift') hoverDecls.push(`transform: translateY(-3px) !important;`);
    if (g?.hoverAnimation === 'scale') hoverDecls.push(`transform: scale(1.04) !important;`);
    if (g?.hoverAnimation === 'glow') hoverDecls.push(`box-shadow: 0 0 28px rgba(139, 124, 199, 0.7) !important;`);
    if (hoverDecls.length > 0) {
      desktopRules.push(`${sel}:hover { transition: all 200ms ease !important; ${hoverDecls.join(' ')} }`);
    }

    // Responsive overrides (Desktop visibility)
    if (g?.desktopVisible === false) {
      if (previewViewport === 'desktop') {
        desktopRules.push(`${sel} { opacity: 0.35 !important; outline: 1px dashed #f59e0b !important; }`);
      } else {
        desktopRules.push(`@media (min-width: 1024px) { ${sel} { display: none !important; } }`);
      }
    }

    // Tablet overrides
    const tabDecls: string[] = [];
    if (safeCss(t?.fontSize?.tablet)) tabDecls.push(`font-size: ${safeCss(t?.fontSize?.tablet)} !important;`);
    if (g?.tabletVisible === false) {
      tabDecls.push(previewViewport === 'tablet' ? `opacity: 0.35 !important;` : `display: none !important;`);
    }
    if (tabDecls.length > 0) {
      if (previewViewport === 'tablet') {
        desktopRules.push(`${sel} { ${tabDecls.join(' ')} }`);
      } else {
        tabletRules.push(`${sel} { ${tabDecls.join(' ')} }`);
      }
    }

    // Mobile overrides
    const mobDecls: string[] = [];
    if (safeCss(t?.fontSize?.mobile)) mobDecls.push(`font-size: ${safeCss(t?.fontSize?.mobile)} !important;`);
    if (g?.mobileVisible === false) {
      mobDecls.push(previewViewport === 'mobile' ? `opacity: 0.35 !important;` : `display: none !important;`);
    }
    if (mobDecls.length > 0) {
      if (previewViewport === 'mobile') {
        desktopRules.push(`${sel} { ${mobDecls.join(' ')} }`);
      } else {
        mobileRules.push(`${sel} { ${mobDecls.join(' ')} }`);
      }
    }
  }

  let css = desktopRules.join('\n');
  if (tabletRules.length > 0) {
    css += `\n@media (max-width: 1023px) and (min-width: 640px) {\n${tabletRules.join('\n')}\n}`;
  }
  if (mobileRules.length > 0) {
    css += `\n@media (max-width: 639px) {\n${mobileRules.join('\n')}\n}`;
  }
  return css;
}

export function injectVisualStylesheets(
  elements: VisualElementRecord[],
  globalDesign: GlobalDesignSettings | null | undefined,
  previewViewport?: 'desktop' | 'tablet' | 'mobile'
): void {
  if (typeof document === 'undefined') return;

  // Gather all fonts referenced globally or per-element
  const fontsToLoad: string[] = [];
  if (globalDesign) {
    if (globalDesign.primaryFont) fontsToLoad.push(globalDesign.primaryFont);
    if (globalDesign.secondaryFont) fontsToLoad.push(globalDesign.secondaryFont);
    if (globalDesign.headingFont) fontsToLoad.push(globalDesign.headingFont);
    if (globalDesign.bodyFont) fontsToLoad.push(globalDesign.bodyFont);
  }
  for (const el of elements) {
    if (el.data?.typography?.fontFamily) {
      fontsToLoad.push(el.data.typography.fontFamily);
    }
  }
  ensureFontsLoaded(fontsToLoad, globalDesign?.customFonts || []);

  // Global Design CSS
  let gdStyle = document.getElementById('mindlyft-global-design') as HTMLStyleElement | null;
  if (!gdStyle) {
    gdStyle = document.createElement('style');
    gdStyle.id = 'mindlyft-global-design';
    document.head.appendChild(gdStyle);
  }
  gdStyle.textContent = buildGlobalDesignCss(globalDesign);

  // Per-element Visual Overrides CSS
  let elStyle = document.getElementById('mindlyft-visual-styles') as HTMLStyleElement | null;
  if (!elStyle) {
    elStyle = document.createElement('style');
    elStyle.id = 'mindlyft-visual-styles';
    document.head.appendChild(elStyle);
  }
  elStyle.textContent = buildVisualElementsCss(elements, previewViewport);
}
