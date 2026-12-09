export interface ResponsiveFontSize {
  desktop?: string;
  tablet?: string;
  mobile?: string;
}

export interface ElementTypography {
  fontFamily?: string;
  fontSize?: ResponsiveFontSize;
  fontWeight?: string;
  fontStyle?: 'normal' | 'italic' | 'oblique' | string;
  color?: string;
  gradientText?: string;
  textAlign?: 'left' | 'center' | 'right' | 'justify' | string;
  lineHeight?: string;
  letterSpacing?: string;
  wordSpacing?: string;
  textTransform?: 'none' | 'uppercase' | 'lowercase' | 'capitalize' | string;
  textDecoration?: 'none' | 'underline' | 'line-through' | string;
  textShadow?: string;
  opacity?: string;
}

export interface ElementDesign {
  marginTop?: string;
  marginRight?: string;
  marginBottom?: string;
  marginLeft?: string;
  paddingTop?: string;
  paddingRight?: string;
  paddingBottom?: string;
  paddingLeft?: string;
  width?: string;
  height?: string;
  backgroundColor?: string;
  backgroundGradient?: string;
  backgroundImage?: string;
  backgroundOpacity?: string;
  borderWidth?: string;
  borderStyle?: 'none' | 'solid' | 'dashed' | 'dotted' | 'double' | string;
  borderColor?: string;
  borderRadius?: string;
  hoverBackground?: string;
  hoverAnimation?: 'none' | 'lift' | 'scale' | 'glow' | string;
  hidden?: boolean;
  desktopVisible?: boolean;
  tabletVisible?: boolean;
  mobileVisible?: boolean;
  orderIndex?: number;
}

export interface VisualElementPayload {
  text?: string;
  isRichHtml?: boolean;
  href?: string;
  openInNewTab?: boolean;
  buttonType?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'custom' | string;
  src?: string;
  alt?: string;
  objectFit?: 'cover' | 'contain' | 'fill' | 'scale-down' | 'none' | string;
  objectPosition?: string;
  cloneOf?: string;
  afterElementId?: string;
  cloneTag?: string;
  cloneClassName?: string;
  deleted?: boolean;
  typography?: ElementTypography;
  design?: ElementDesign;
}

export interface VisualElementRecord {
  id?: number;
  pageSlug: string;
  elementId: string;
  elementType: string;
  label: string;
  data: VisualElementPayload;
  publishedData?: VisualElementPayload;
  status: 'draft' | 'published' | string;
  hasUnpublishedChanges?: boolean;
  updatedAt?: string;
}

export interface CustomWebFont {
  name: string;
  url: string;
}

export interface GlobalDesignSettings {
  primaryFont: string;
  secondaryFont: string;
  headingFont: string;
  bodyFont: string;
  customFonts: CustomWebFont[];
  paragraphSize: string;
  h1Size: string;
  h2Size: string;
  h3Size: string;
  h4Size: string;
  h5Size: string;
  h6Size: string;
  defaultFontWeight: string;
  primaryTextColor: string;
  secondaryTextColor: string;
  themeColors: {
    background: string;
    surface: string;
    accent: string;
    accentLight: string;
    highlight: string;
    line?: string;
    brand?: string;
    brandAlt?: string;
    ink?: string;
    muted?: string;
    paper?: string;
  };
  buttonStyles: {
    borderRadius: string;
    fontWeight: string;
    paddingX: string;
    paddingY: string;
    primaryBg: string;
    primaryText: string;
  };
  globalBorderRadius: string;
  globalSpacing: string;
}

export const DEFAULT_GLOBAL_DESIGN: GlobalDesignSettings = {
  primaryFont: 'Plus Jakarta Sans',
  secondaryFont: 'Manrope',
  headingFont: '',
  bodyFont: '',
  customFonts: [],
  paragraphSize: '',
  h1Size: '',
  h2Size: '',
  h3Size: '',
  h4Size: '',
  h5Size: '',
  h6Size: '',
  defaultFontWeight: '',
  primaryTextColor: '',
  secondaryTextColor: '',
  themeColors: {
    background: '#0E0B1D',
    surface: '#2A1E4D',
    accent: '#5A3B8C',
    accentLight: '#8B7CC7',
    highlight: '#C9C2E3',
    line: '#3A3A52',
    brand: '#5F37D7',
    brandAlt: '#447FE7',
    ink: '#0B0F26',
    muted: '#525B7A',
    paper: '#F7F8FC',
  },
  buttonStyles: {
    borderRadius: '',
    fontWeight: '',
    paddingX: '',
    paddingY: '',
    primaryBg: '',
    primaryText: '',
  },
  globalBorderRadius: '',
  globalSpacing: '',
};

export interface VisualNavigatorNode {
  elementId: string;
  parentId: string | null;
  pageSlug: string;
  tag: string;
  elementType: 'section' | 'heading' | 'text' | 'button' | 'image' | 'video' | 'container';
  label: string;
  previewText: string;
  hidden: boolean;
  cmsSectionId?: number;
  depth: number;
}

export type ThemeColorKey = keyof GlobalDesignSettings['themeColors'];

/** The website's colour slots. Each one drives a theme colour used across every page. */
export const THEME_COLOR_SLOTS: Array<{ key: ThemeColorKey; cssVar: string; label: string; hint: string; original: string }> = [
  { key: 'background', cssVar: '--color-ml-bg', label: 'Dark background', hint: 'Main background of the dark sections', original: '#0E0B1D' },
  { key: 'surface', cssVar: '--color-ml-surface', label: 'Card background', hint: 'Cards and panels on dark sections', original: '#2A1E4D' },
  { key: 'accent', cssVar: '--color-ml-accent', label: 'Main accent', hint: 'Buttons and colour gradients', original: '#5A3B8C' },
  { key: 'accentLight', cssVar: '--color-ml-accent-light', label: 'Soft accent', hint: 'Icons, glows and hover borders', original: '#8B7CC7' },
  { key: 'highlight', cssVar: '--color-ml-highlight', label: 'Highlight', hint: 'Highlighted words and light text on dark sections', original: '#C9C2E3' },
  { key: 'line', cssVar: '--color-ml-line', label: 'Lines & borders', hint: 'Dividers and card outlines on dark sections', original: '#3A3A52' },
  { key: 'brand', cssVar: '--color-ml-brand', label: 'Brand colour', hint: 'Links, labels and buttons on light sections', original: '#5F37D7' },
  { key: 'brandAlt', cssVar: '--color-ml-brand-alt', label: 'Second brand colour', hint: 'The second colour in brand gradients', original: '#447FE7' },
  { key: 'ink', cssVar: '--color-ml-ink', label: 'Dark text', hint: 'Headings and text on light sections', original: '#0B0F26' },
  { key: 'muted', cssVar: '--color-ml-muted', label: 'Grey text', hint: 'Smaller supporting text on light sections', original: '#525B7A' },
  { key: 'paper', cssVar: '--color-ml-paper', label: 'Light background', hint: 'Background of the light sections', original: '#F7F8FC' },
];
