export type RoutePath =
  | '/'
  | '/portfolio'
  | '/services'
  | '/rd'
  | '/team'
  | '/register'
  | '/login'
  | '/portal'
  | '/privacy'
  | '/terms'
  | '/cookies'
  | `/departments/${string}`
  | `/products/${string}`;

export interface AuthenticatedUser {
  id: number;
  fullName: string;
  email: string;
  mobile: string;
  organisation: string;
  userType: string;
  createdAt: string;
}

export interface InquiryRecord {
  id: number;
  name: string;
  email: string;
  mobile: string;
  organisation: string;
  topic: string;
  message: string;
  status: string;
  createdAt: string;
}

export interface DepartmentItem {
  slug: string;
  index: string;
  title: string;
  tagline: string;
  description: string;
  longDescription: string;
  image: string;
  focusAreas: string[];
  deliverables: string[];
  architectureHighlights: string[];
}

export interface ProductItem {
  slug: string;
  name: string;
  category: string;
  status: string;
  shortDescription: string;
  longDescription: string;
  modules: string[];
  targetUsers: string[];
  accentType: 'purple' | 'blue' | 'gradient';
}

export interface ServiceItem {
  id: string;
  title: string;
  category: string;
  description: string;
  capabilities: string[];
  benefits: string[];
  departmentSlug: string;
}

export interface PortfolioItem {
  id: string;
  category: string;
  title: string;
  description: string;
  image: string;
  statusNote: string;
  isPlaceholder: boolean;
  departmentSlug: string;
}

export interface TeamMember {
  id: string;
  index: string;
  group: 'Director' | 'Team Members';
  name: string;
  initials: string;
  role: string;
  affiliation: string;
  location: string;
  photo: string;
  bio: string;
  expertise: string[];
  focusHighlights: string[];
  isPlaceholder?: boolean;
  socials: {
    linkedin?: string;
    github?: string;
    website?: string;
  };
}

