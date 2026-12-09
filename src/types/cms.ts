import type { GlobalDesignSettings, VisualElementRecord } from './visual';

export interface GlobalSettings {
  siteName: string;
  siteTagline: string;
  logoUrl: string;
  faviconUrl: string;
  contactEmail: string;
  contactNumber: string;
  companyAddress: string;
  branches: string;
  socialLinks: {
    linkedin?: string;
    instagram?: string;
    facebook?: string;
    youtube?: string;
    website?: string;
  };
  footerDescription: string;
  footerCopyright: string;
  headerSettings: {
    loginLabel?: string;
    loginUrl?: string;
    loginVisible?: boolean;
    ctaLabel?: string;
    ctaUrl?: string;
    ctaVisible?: boolean;
    stickyHeader?: boolean;
  };
  seoDefaults: {
    defaultTitleSuffix?: string;
    defaultDescription?: string;
    defaultOgImage?: string;
  };
  analyticsId: string;
  privacyUrl: string;
  termsUrl: string;
  cookiesUrl: string;
}

export interface CmsNavItem {
  id: number;
  location: string;
  parentId: number | null;
  label: string;
  url: string;
  isExternal: boolean;
  isVisible: boolean;
  displayOrder: number;
  openInNewTab: boolean;
}

export interface CmsSeoMeta {
  seoTitle: string;
  metaDescription: string;
  ogImage: string;
  socialTitle: string;
  socialDescription: string;
  canonicalUrl: string;
  robotsIndex: string;
}

export type SectionType =
  | 'hero'
  | 'text_content'
  | 'image_text'
  | 'image_gallery'
  | 'video'
  | 'team_grid'
  | 'product_cards'
  | 'services_grid'
  | 'portfolio_grid'
  | 'statistics'
  | 'testimonials'
  | 'events_sessions'
  | 'cta'
  | 'contact'
  | 'custom_html';

export interface CmsSection {
  id: number;
  pageId?: number;
  sectionKey: string;
  sectionType: SectionType | string;
  title: string;
  subheading: string;
  description: string;
  content: Record<string, unknown>;
  displayOrder: number;
  isVisible: boolean;
  desktopVisible: boolean;
  mobileVisible: boolean;
  status: string;
  hasUnpublishedChanges?: boolean;
  updatedAt?: string;
}

export interface CmsPage {
  id: number;
  title: string;
  slug: string;
  pageType: string;
  description: string;
  featuredImage: string;
  status: 'published' | 'draft' | 'hidden' | string;
  navVisible: boolean;
  scheduledPublishAt?: string | null;
  isDeleted?: boolean;
  deletedAt?: string | null;
  publishedAt: string | null;
  updatedAt: string;
  sectionCount?: number;
  seo: CmsSeoMeta | null;
  sections: CmsSection[];
}

export interface CmsPortfolioProject {
  id: number;
  slug: string;
  title: string;
  category: string;
  summary: string;
  description: string;
  image: string;
  logo: string;
  techTags: string[];
  projectLink: string;
  metrics: Record<string, unknown>;
  isFeatured: boolean;
  status: string;
  displayOrder: number;
}

export interface CmsProduct {
  id: number;
  slug: string;
  name: string;
  category: string;
  badgeStatus: string;
  shortDescription: string;
  longDescription: string;
  logoUrl: string;
  bannerUrl: string;
  images: string[];
  videoUrl: string;
  modules: string[];
  targetUsers: string[];
  productLink: string;
  accentType: 'purple' | 'blue' | 'gradient';
  experience: Record<string, unknown>;
  isFeatured: boolean;
  status: string;
  displayOrder: number;
}

export interface CmsService {
  id: number;
  slug: string;
  title: string;
  category: string;
  description: string;
  image: string;
  capabilities: string[];
  benefits: string[];
  ctaText: string;
  ctaLink: string;
  departmentSlug: string;
  iconKey: string;
  isFeatured: boolean;
  status: string;
  displayOrder: number;
}

export interface CmsResearchProject {
  id: number;
  slug: string;
  indexLabel: string;
  title: string;
  tagline: string;
  category: string;
  description: string;
  longDescription: string;
  image: string;
  documentUrl: string;
  focusAreas: string[];
  deliverables: string[];
  architectureHighlights: string[];
  researchStatus: string;
  status: string;
  displayOrder: number;
}

export interface CmsTeamMember {
  id: number;
  slug: string;
  indexLabel: string;
  group: string;
  name: string;
  initials: string;
  role: string;
  department: string;
  affiliation: string;
  location: string;
  photo: string;
  bio: string;
  expertise: string[];
  focusHighlights: string[];
  socials: {
    linkedin?: string;
    github?: string;
    website?: string;
    twitter?: string;
  };
  isFeatured: boolean;
  status: string;
  displayOrder: number;
}

export interface CmsEventSession {
  id: number;
  slug: string;
  name: string;
  description: string;
  bannerImage: string;
  eventDate: string;
  startTime: string;
  endTime: string;
  location: string;
  speakerName: string;
  registrationLink: string;
  category: string;
  eventStatus: 'Upcoming' | 'Completed' | 'Cancelled' | string;
  visibility: 'published' | 'draft' | string;
  displayOrder: number;
}

export interface CmsBootstrapData {
  previewMode: boolean;
  globalSettings: GlobalSettings | null;
  navigation: CmsNavItem[];
  pages: CmsPage[];
  portfolioProjects: CmsPortfolioProject[];
  products: CmsProduct[];
  services: CmsService[];
  researchProjects: CmsResearchProject[];
  teamMembers: CmsTeamMember[];
  eventsSessions: CmsEventSession[];
  visualElements?: VisualElementRecord[];
  globalDesign?: GlobalDesignSettings;
}

export interface AdminModulePermission {
  module: string;
  canView: boolean;
  canCreate: boolean;
  canEdit: boolean;
  canDelete: boolean;
  canPublish: boolean;
}

export interface AdminUserProfile {
  id: number;
  fullName: string;
  email: string;
  roleId: number;
  roleSlug: string;
  roleName: string;
  isActive: boolean;
  permissions: Record<string, AdminModulePermission>;
}

export interface MediaLibraryItem {
  id: number;
  filename: string;
  originalName: string;
  folder: string;
  mimeType: string;
  mediaType: 'image' | 'video' | 'document' | string;
  sizeBytes: number;
  url: string;
  altText: string;
  createdAt: string;
  updatedAt: string;
}
