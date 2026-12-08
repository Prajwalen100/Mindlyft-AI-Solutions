import { PRODUCT_EXPERIENCES } from './productExperiences';
import type { ProductExperience, ProductFeatureCardItem } from './productExperiences';

interface CatalogProductConfig {
  slug: string;
  displayTitle: string;
  tagline: string;
  summary: string;
  modules: string[];
  audience: string;
}

function createCatalogExperience(config: CatalogProductConfig): ProductExperience {
  const featureStack: ProductFeatureCardItem[] = config.modules.map((module, index) => ({
    id: `${config.slug}-feature-${index + 1}`,
    title: module,
    description: `${module} is one of the capabilities included in ${config.displayTitle}. ${config.summary}`,
    ctaLabel: `Explore ${module}`,
    visualType: 'tracker',
    visualData: {
      headerLabel: module,
      statusLabel: 'Product capability',
      actionLabel: 'Review capability',
      cards: [
        {
          title: module,
          subtitle: config.audience,
          badge: 'Included',
        },
      ],
    },
  }));

  const focusModules = config.modules.slice(0, 3);

  return {
    slug: config.slug,
    displayTitle: config.displayTitle,
    tagline: config.tagline,
    videoSrc: '',
    videoCaption: `${config.displayTitle} product preview`,
    setupTime: 'Guided',
    trialSeats: 'Team-wide',
    timeSavedNote: config.summary,
    withoutItems: [
      {
        title: 'Information Across Separate Tools',
        detail: `${config.audience} may need to coordinate ${config.modules[0].toLowerCase()} across separate tools.`,
        timeCost: 'Scattered',
      },
      {
        title: 'Manual Workflow Coordination',
        detail: `Keeping ${config.modules[1].toLowerCase()} organized can require repeated manual updates.`,
        timeCost: 'Manual',
      },
      {
        title: 'Limited Shared Visibility',
        detail: `Reviewing ${config.modules[2].toLowerCase()} is harder when information is not kept together.`,
        timeCost: 'Limited',
      },
    ],
    withItems: focusModules.map((module) => ({
      title: module,
      detail: `${module} is available in ${config.displayTitle} for ${config.audience.toLowerCase()}.`,
      timeCost: 'Included',
    })),
    featureStack,
    pillars: focusModules.map((module, index) => ({
      id: `${config.slug}-pillar-${index + 1}`,
      title: module,
      headline: `Manage ${module.toLowerCase()} in one workspace`,
      detail: config.summary,
      bullet: module,
    })),
    howItWorks: [
      {
        step: '01',
        title: 'Set Up Your Workspace',
        description: `Create a shared ${config.displayTitle} workspace for ${config.audience.toLowerCase()}.`,
      },
      {
        step: '02',
        title: 'Use the Product Features',
        description: `Work with ${focusModules.join(', ').toLowerCase()} from the product workspace.`,
      },
      {
        step: '03',
        title: 'Review the Results',
        description: `Keep the product's key information available to the people who need it.`,
      },
    ],
    comparisonRows: [
      ...config.modules.map((module) => ({
        feature: module,
        legacy: 'Separate tools',
        mindlyft: 'Included',
      })),
      {
        feature: 'Guided setup',
        legacy: 'Manual configuration',
        mindlyft: 'Available',
      },
    ],
    pricing: {
      starterPriceMonthly: '₹0',
      starterPriceAnnual: '₹0',
      growthPriceMonthly: 'Contact us',
      growthPriceAnnual: 'Contact us',
      enterpriseLabel: 'Contact us',
      starterFeatures: [
        '10-day product trial',
        ...config.modules.slice(0, 3),
      ],
      growthFeatures: config.modules.slice(0, 4),
      enterpriseFeatures: [
        ...config.modules,
        'Guided product consultation',
      ],
    },
    faqs: [
      {
        q: `What does ${config.displayTitle} include?`,
        a: `${config.displayTitle} includes ${config.modules.join(', ').toLowerCase()}.`,
      },
      {
        q: `Who is ${config.displayTitle} for?`,
        a: `It is designed for ${config.audience.toLowerCase()}.`,
      },
      {
        q: 'Can I discuss setup and access?',
        a: 'Yes. Contact the MindLyft AI team to discuss setup and product access.',
      },
    ],
  };
}

const REBRANDED_AND_NEW_EXPERIENCES: Record<string, ProductExperience> = {
  calibupx: createCatalogExperience({
    slug: 'calibupx',
    displayTitle: 'CALIBUPX',
    tagline: 'Assess student skills and placement readiness with online tests and performance reports.',
    summary: 'Online assessments that measure student skills and readiness for placements.',
    audience: 'colleges, trainers, and placement teams',
    modules: [
      'Timed aptitude, technical, and coding tests',
      'Question bank and test creation',
      'Automatic evaluation and scoring',
      'Rankings and detailed performance reports',
      'Dashboards for colleges and trainers',
    ],
  }),
  hrms: createCatalogExperience({
    slug: 'hrms',
    displayTitle: 'AWFICIO',
    tagline: 'Handle employee records and day-to-day HR work in one system.',
    summary: 'A human resource management system for everyday employee and HR workflows.',
    audience: 'HR teams, employees, and people operations',
    modules: [
      'Employee profiles and documents',
      'Attendance and leave management',
      'Payroll and payslips',
      'Employee onboarding',
      'Employee self-service portal',
    ],
  }),
  'department-monitoring-system': createCatalogExperience({
    slug: 'department-monitoring-system',
    displayTitle: 'AWFISHUB',
    tagline: 'One workspace to run teams and track company-wide performance.',
    summary: 'Unified enterprise management and performance monitoring for teams.',
    audience: 'company leaders, department managers, and teams',
    modules: [
      'Unified dashboard across departments',
      'Task and project tracking',
      'KPIs and individual and team performance monitoring',
      'Reports and alerts',
      'Role-based access',
    ],
  }),
  rillet: createCatalogExperience({
    slug: 'rillet',
    displayTitle: 'Mindlyft Finance',
    tagline: 'Automate routine accounting so finance teams can focus on their work.',
    summary: 'AI accounting tools for common finance workflows.',
    audience: 'accounting teams and finance professionals',
    modules: [
      'Invoice and receipt capture',
      'Automatic categorisation of transactions',
      'Bank reconciliation',
      'Ledgers and financial reports',
      'Reminders and an accounting assistant',
    ],
  }),
  'placement-assistance-software': createCatalogExperience({
    slug: 'placement-assistance-software',
    displayTitle: 'Placement Assistance Software',
    tagline: 'Manage the placement process from student profiles through job offers.',
    summary: 'Organize student placement activities, company drives, applications, and reports.',
    audience: 'college placement cells, students, and placement coordinators',
    modules: [
      'Student profiles and resumes',
      'Company and drive management',
      'Applications and shortlisting tracker',
      'Interview scheduling and notifications',
      'Placement statistics and reports',
    ],
  }),
  'ai-powered-recruitment-platform': createCatalogExperience({
    slug: 'ai-powered-recruitment-platform',
    displayTitle: 'AI-Powered Recruitment Platform',
    tagline: 'Help recruiters find and shortlist the right candidates faster with AI.',
    summary: 'Recruitment workflows for job listings, candidate review, and hiring analytics.',
    audience: 'recruiters, hiring teams, and talent acquisition teams',
    modules: [
      'Job posting and application pipeline',
      'AI resume screening and candidate ranking',
      'Interview scheduling',
      'Candidate communication',
      'Hiring analytics',
    ],
  }),
};

export const CATALOG_PRODUCT_EXPERIENCES: Record<string, ProductExperience> = {
  emellos: PRODUCT_EXPERIENCES.emellos,
  crms: PRODUCT_EXPERIENCES.crms,
  erp: PRODUCT_EXPERIENCES.erp,
  ...REBRANDED_AND_NEW_EXPERIENCES,
};
