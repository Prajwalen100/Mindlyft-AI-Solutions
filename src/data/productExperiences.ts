export interface ComparisonRow {
  feature: string;
  legacy: string | boolean;
  mindlyft: string | boolean;
}

export interface ProductFeatureCardItem {
  id: string;
  title: string;
  description: string;
  ctaLabel: string;
  visualType: 'intake' | 'tracker' | 'guardrails' | 'routing' | 'analytics';
  visualData: {
    headerLabel: string;
    promptText?: string;
    actionLabel?: string;
    cards: { title: string; subtitle: string; badge?: string }[];
    metrics?: { label: string; value: string }[];
    flowSteps?: { role: string; owner: string; rule: string; status: string }[];
  };
}

export interface ProductExperience {
  slug: string;
  displayTitle: string;
  tagline: string;
  videoSrc: string;
  videoCaption: string;
  setupTime: string;
  trialSeats: string;
  timeSavedNote: string;
  withoutItems: { title: string; detail: string; timeCost: string }[];
  withItems: { title: string; detail: string; timeCost: string }[];
  featureStack: ProductFeatureCardItem[];
  pillars: { id: string; title: string; headline: string; detail: string; bullet: string }[];
  howItWorks: { step: string; title: string; description: string }[];
  comparisonRows: ComparisonRow[];
  pricing: {
    starterPriceMonthly: string;
    starterPriceAnnual: string;
    growthPriceMonthly: string;
    growthPriceAnnual: string;
    enterpriseLabel: string;
    starterFeatures: string[];
    growthFeatures: string[];
    enterpriseFeatures: string[];
  };
  faqs: { q: string; a: string }[];
}

export const PRODUCT_EXPERIENCES: Record<string, ProductExperience> = {
  emellos: {
    slug: 'emellos',
    displayTitle: 'EMELLOS',
    tagline:
      'Unify internal requests, cross-department approvals, and intelligent team routing in one workspace.',
    videoSrc: '/assets/aistudio/mindlyft-with-animated-intro_3d28fdd4.mp4',
    videoCaption: 'EMELLOS Workflow Engine Preview',
    setupTime: '15 Min Setup',
    trialSeats: 'Up to 25 Seats',
    timeSavedNote: 'Teams recover 12–16 hours every week after replacing ad-hoc chat with EMELLOS',
    withoutItems: [
      {
        title: 'Buried Requests Across Chat & Email',
        detail: 'Approvals, client escalations, and urgent handoffs vanish across fragmented chat threads.',
        timeCost: '35 min',
      },
      {
        title: 'Manual Follow-Ups With Leads',
        detail: 'Operations managers spend mornings pinging teammates one by one for status updates.',
        timeCost: '45 min',
      },
      {
        title: 'Zero Visibility on Bottlenecks',
        detail: 'Leadership spots stalled deliverables only after deadlines have already slipped.',
        timeCost: '60 min',
      },
    ],
    withItems: [
      {
        title: 'Structured Intake & Auto-Routing',
        detail: 'Every request is categorized, assigned an owner, and given a live SLA timer automatically.',
        timeCost: '0 min',
      },
      {
        title: 'Real-Time Command Center',
        detail: 'Open EMELLOS and immediately inspect active approvals, team load, and SLA health.',
        timeCost: '2 min',
      },
      {
        title: 'Automated Escalation & Digests',
        detail: 'Smart triggers alert reviewers before deadlines slip and compile instant reports.',
        timeCost: '0 min',
      },
    ],
    featureStack: [
      {
        id: 'emellos-intake',
        title: 'Guided Cross-Team Intake Forms',
        description:
          'EMELLOS uses dynamic, department-specific intake forms that automatically prompt employees for the right files, cost centers, and priority levels before a request is logged.',
        ctaLabel: 'Explore More',
        visualType: 'intake',
        visualData: {
          headerLabel: 'Which workflows are awaiting department intake today?',
          promptText: 'Route vendor & IT onboarding requests automatically',
          actionLabel: 'Submit Request',
          cards: [
            { title: 'Security & API Review', subtitle: 'Due Mar 18 · Engineering', badge: '2 Pending' },
            { title: 'Vendor Onboarding Kit', subtitle: 'Due Mar 22 · Finance', badge: 'Ready' },
          ],
        },
      },
      {
        id: 'emellos-tracker',
        title: 'Centralised Workflow Tracking Hub',
        description:
          'Requesters see live status across every open handoff without sending follow-up messages. Department leads share a real-time board across pending, active, and resolved queues.',
        ctaLabel: 'Explore More',
        visualType: 'tracker',
        visualData: {
          headerLabel: 'Select workflow queue to inspect',
          actionLabel: 'Send for Approval',
          cards: [
            { title: 'IT Access Provisioning', subtitle: '4 Active Tasks · SLA 2h', badge: 'Active' },
            { title: 'Client Pilot Deployment', subtitle: 'AI Lab · Delivery', badge: 'Verified' },
            { title: 'Vendor Contract Sign-Off', subtitle: 'Procurement · Legal', badge: 'Review' },
          ],
          metrics: [
            { label: 'Active Queues', value: '1,284' },
            { label: 'Resolved Today', value: '96' },
            { label: 'SLA Met', value: '99.2%' },
          ],
        },
      },
      {
        id: 'emellos-guardrails',
        title: 'Eliminate Unapproved Handoffs Early',
        description:
          'EMELLOS enforces required checklist gates, budget limits, and security sign-offs at submission so operations teams catch missing details before work stalls.',
        ctaLabel: 'Explore More',
        visualType: 'guardrails',
        visualData: {
          headerLabel: 'Operations Policy Desk',
          cards: [
            { title: 'SLA Gate Check', subtitle: 'IT Security · Auto-Verified', badge: 'Passed' },
            { title: 'Budget Alignment', subtitle: 'Finance · Cost Center A', badge: 'Matched' },
            { title: 'Owner Assignment', subtitle: 'Operations · Pune HQ', badge: 'Assigned' },
          ],
          flowSteps: [
            { role: 'Intake', owner: 'Form Validated', rule: 'Mandatory fields complete', status: 'Verified' },
            { role: 'Policy', owner: 'Rule Engine', rule: 'Within dept SLA limits', status: 'Approved' },
            { role: 'Audit', owner: 'Immutable Log', rule: 'Timestamped handoff', status: 'Locked' },
          ],
        },
      },
      {
        id: 'emellos-routing',
        title: 'Intelligent Routing for Every Request',
        description:
          'Automatically route incoming tickets to the exact reviewer based on department, urgency, and workload capacity. One-click approvals preserve a complete tamper-proof audit trail.',
        ctaLabel: 'Explore More',
        visualType: 'routing',
        visualData: {
          headerLabel: 'Intelligent Routing',
          promptText: 'Security Audit · High Urgency',
          flowSteps: [
            { role: 'Engineering Lead', owner: 'Mahesh Shinde', rule: 'Technical Review Gate', status: 'Pending' },
            { role: 'Operations Head', owner: 'Pooja Ahire', rule: 'SLA Escalation > 4h', status: 'Approved' },
            { role: 'Finance Sign-Off', owner: 'Ashish Pandey', rule: 'Budget Tier > ₹1L', status: 'Queued' },
          ],
          cards: [],
        },
      },
      {
        id: 'emellos-analytics',
        title: 'SLA Intelligence Built Into Operations',
        description:
          'Give leadership immediate visibility into resolution speed, departmental bottlenecks, and SLA adherence directly inside the workspace with zero manual report compiling.',
        ctaLabel: 'Explore More',
        visualType: 'analytics',
        visualData: {
          headerLabel: 'Department SLA & Velocity',
          actionLabel: 'Inspect Insights',
          metrics: [
            { label: 'Avg Turnaround', value: '1.8 hrs' },
            { label: 'Weekly Resolved', value: '482' },
          ],
          cards: [
            { title: 'Engineering & AI Lab', subtitle: '99.4% SLA adherence · 142 closed', badge: '+18%' },
            { title: 'Finance & Procurement', subtitle: '98.1% SLA adherence · 89 closed', badge: '+12%' },
          ],
        },
      },
    ],
    pillars: [
      {
        id: 'intake',
        title: 'Structured Intake',
        headline: 'Turn Scattered Messages Into Clean Queues',
        detail:
          'Standardize requests across operations, finance, and engineering so every submission enters with required context and zero back-and-forth.',
        bullet: 'Pre-built templates launch in under 15 minutes',
      },
      {
        id: 'routing',
        title: 'Intelligent Routing',
        headline: 'Route Approvals Without Manual Chasing',
        detail:
          'Define condition-based approval paths that assign reviewers dynamically, track turnaround timers, and escalate stalled steps.',
        bullet: 'Cuts average internal sign-off wait times by 60%',
      },
      {
        id: 'visibility',
        title: 'Execution Telemetry',
        headline: 'Real-Time Clarity Across Every Unit',
        detail:
          'Replace weekly status calls with live bottleneck metrics, completed milestone logs, and board-ready operational exports.',
        bullet: 'Full audit trail on every decision and handoff',
      },
    ],
    howItWorks: [
      {
        step: '01',
        title: 'Connect Your Departments',
        description: 'Import teams and set department approval owners in under 15 minutes.',
      },
      {
        step: '02',
        title: 'Automate Routing & SLAs',
        description: 'Workflows assign themselves automatically with real-time escalation triggers.',
      },
      {
        step: '03',
        title: 'Monitor & Scale Execution',
        description: 'Track approvals, clear bottlenecks early, and export verified SLA metrics.',
      },
    ],
    comparisonRows: [
      { feature: 'Structured Cross-Team Request Queues', legacy: false, mindlyft: true },
      { feature: 'Automated SLA Timers & Escalations', legacy: false, mindlyft: true },
      { feature: 'Complete Approval Audit Trail', legacy: false, mindlyft: true },
      { feature: 'Unified Desktop + Mobile Reviewer App', legacy: false, mindlyft: true },
      { feature: '10-Day Full Premium Trial Included', legacy: 'N/A', mindlyft: 'Free 10 Days' },
    ],
    pricing: {
      starterPriceMonthly: '₹0',
      starterPriceAnnual: '₹0',
      growthPriceMonthly: '₹299',
      growthPriceAnnual: '₹219',
      enterpriseLabel: 'Custom Enterprise',
      starterFeatures: [
        'Full 10-Day Premium Trial Access',
        'Up to 25 Active Team Members',
        'Pre-built Approval & Escalation Rules',
        'Guided Onboarding Session Included',
      ],
      growthFeatures: [
        'Unlimited Workflows & Custom Forms',
        'Multi-Stage SLA Escalation Engine',
        'Cross-Department Telemetry Reports',
        'API Webhooks + Priority Support',
      ],
      enterpriseFeatures: [
        'Unlimited Seats & Custom VPC Hosting',
        'SSO / SAML & Granular RBAC Governance',
        'Dedicated Solutions Architect in Pune',
        'Custom ERP & HRMS Deep Integrations',
      ],
    },
    faqs: [
      {
        q: 'How fast can our organization launch EMELLOS?',
        a: 'Most teams configure their initial approval flows and invite up to 25 members during the 10-day free trial in under 15 minutes.',
      },
      {
        q: 'Does EMELLOS replace internal email and chat threads?',
        a: 'Yes for operational approvals and handoffs—every request carries its files, SLA timer, and decision history in one searchable record.',
      },
      {
        q: 'Can we test all premium modules during the 10-day trial?',
        a: 'Yes. Every 10-day free trial unlocks full workflow routing, automated SLA alerts, analytics dashboards, and mobile approvals.',
      },
      {
        q: 'Can EMELLOS integrate with our ERP or HRMS?',
        a: 'Yes. EMELLOS connects natively with MindLyft HRMS, ERP, CRMS, and external webhooks or REST APIs.',
      },
    ],
  },

  hrms: {
    slug: 'hrms',
    displayTitle: 'HRMS',
    tagline:
      'Automate employee onboarding, real-time attendance sync, shift scheduling, and payroll readiness.',
    videoSrc: '/assets/aistudio/mindlyft-full-720_61bafedd.mp4',
    videoCaption: 'HRMS Workforce Operations Preview',
    setupTime: '20 Min Setup',
    trialSeats: 'Up to 50 Profiles',
    timeSavedNote: 'HR teams save 14+ hours per payroll cycle by eliminating manual attendance sheets',
    withoutItems: [
      {
        title: 'Messy Biometric & CSV Reconciliations',
        detail: 'HR spends hours merging punch logs, remote check-ins, and half-day spreadsheets.',
        timeCost: '50 min',
      },
      {
        title: 'Chasing Leave Approvals on Chat',
        detail: 'Managers forget verbal approvals while payroll teams scramble at month-end.',
        timeCost: '35 min',
      },
      {
        title: 'Scattered Onboarding Documents',
        detail: 'Offer letters, IDs, and asset assignments sit across folders and email inboxes.',
        timeCost: '40 min',
      },
    ],
    withItems: [
      {
        title: 'Live Attendance & Shift Sync',
        detail: 'Office check-ins, hybrid rosters, and field attendance sync automatically in real time.',
        timeCost: '0 min',
      },
      {
        title: 'One-Click Leave & Coverage View',
        detail: 'Employees request leave cleanly while managers verify team capacity immediately.',
        timeCost: '1 min',
      },
      {
        title: 'Payroll-Ready Exports Every Cycle',
        detail: 'Verified work hours, leave balances, and compliance summaries compile automatically.',
        timeCost: '2 min',
      },
    ],
    featureStack: [
      {
        id: 'hrms-onboarding',
        title: 'Guided Day-1 Employee Onboarding',
        description:
          'HRMS walks every new teammate through structured document uploads, policy acknowledgments, and IT asset checklists automatically before day one begins.',
        ctaLabel: 'Explore More',
        visualType: 'intake',
        visualData: {
          headerLabel: 'Upcoming onboarding checklists & compliance tasks',
          promptText: 'Prepare offer verification & hardware desk for Pune HQ hires',
          actionLabel: 'Launch Checklist',
          cards: [
            { title: 'Rohan Deshmukh · AI Lab', subtitle: 'NDA & Tax Forms Verified', badge: '90% Done' },
            { title: 'Neha Joshi · Operations', subtitle: 'Joining Mar 24 · ID Pending', badge: 'In Review' },
          ],
        },
      },
      {
        id: 'hrms-attendance',
        title: 'Centralised Attendance & Shift Sync',
        description:
          'Capture office biometrics, hybrid check-ins, and rotational shift schedules inside one unified workforce board without manual CSV merging.',
        ctaLabel: 'Explore More',
        visualType: 'tracker',
        visualData: {
          headerLabel: 'Live roster & daily check-in synchronization',
          actionLabel: 'Approve Timesheet',
          cards: [
            { title: 'Pune HQ · Morning Shift A', subtitle: '94/96 Checked In · 09:05 AM', badge: 'Live' },
            { title: 'Remote Engineering Pod', subtitle: '42 Active · Hybrid Sync', badge: 'Synced' },
            { title: 'Leave Coverage Queue', subtitle: '8 Requests · 0 Conflicts', badge: 'Ready' },
          ],
          metrics: [
            { label: 'Present Today', value: '96.4%' },
            { label: 'Active Profiles', value: '248' },
            { label: 'Payroll Ready', value: '100%' },
          ],
        },
      },
      {
        id: 'hrms-payroll-checks',
        title: 'Prevent Payroll Formula Errors at Source',
        description:
          'Verify overtime logs, approved leave deductions, and attendance exceptions continuously across the month so finance closes payroll with zero manual spreadsheet edits.',
        ctaLabel: 'Explore More',
        visualType: 'guardrails',
        visualData: {
          headerLabel: 'Payroll Compliance Ledger',
          cards: [
            { title: 'Attendance Totals', subtitle: '248 Records Reconciled', badge: 'Verified' },
            { title: 'Leave & Comp-Offs', subtitle: 'All Manager Approvals Synced', badge: 'Matched' },
            { title: 'Statutory Deductions', subtitle: 'PF / PT / TDS Auto-Checked', badge: 'Compliant' },
          ],
          flowSteps: [
            { role: 'Biometric', owner: 'Shift Sync', rule: 'Zero unverified punches', status: 'Matched' },
            { role: 'Leave Desk', owner: 'Balance Engine', rule: 'Accruals reconciled', status: 'Approved' },
            { role: 'Finance', owner: 'Cycle Export', rule: 'Bank-ready payout file', status: 'Ready' },
          ],
        },
      },
      {
        id: 'hrms-leave-routing',
        title: 'Automated Leave & Appraisal Routing',
        description:
          'Route leave requests, expense claims, and quarterly appraisal reviews straight to the right reporting manager and HR lead while showing live team coverage.',
        ctaLabel: 'Explore More',
        visualType: 'routing',
        visualData: {
          headerLabel: 'Leave & Review Policy',
          promptText: '5-Day Annual Leave · Software Team',
          flowSteps: [
            { role: 'Team Lead', owner: 'Sneha Kulkarni', rule: 'Sprint coverage check', status: 'Approved' },
            { role: 'HR Ops Desk', owner: 'Karan Mehta', rule: 'Accrual balance verified', status: 'Synced' },
            { role: 'Payroll Export', owner: 'Auto-Ledger', rule: 'Cycle summary updated', status: 'Queued' },
          ],
          cards: [],
        },
      },
      {
        id: 'hrms-analytics',
        title: 'Workforce & Retention Analytics',
        description:
          'Track department attendance patterns, leave trends, and headcount growth metrics directly inside HRMS to support proactive people planning.',
        ctaLabel: 'Explore More',
        visualType: 'analytics',
        visualData: {
          headerLabel: 'Workforce Health & Retention',
          actionLabel: 'Inspect People Metrics',
          metrics: [
            { label: 'Monthly Retention', value: '98.2%' },
            { label: 'Onboarding Time', value: '1.4 Days' },
          ],
          cards: [
            { title: 'AI Lab & Engineering', subtitle: '97.8% attendance consistency', badge: 'Healthy' },
            { title: 'Operations & Delivery', subtitle: '100% appraisal cycle completion', badge: 'On Track' },
          ],
        },
      },
    ],
    pillars: [
      {
        id: 'attendance',
        title: 'Attendance & Shifts',
        headline: 'Zero Month-End Attendance Scrambles',
        detail:
          'Sync hybrid offices, flexible hours, and rotational shifts automatically into clean verified timesheets ready for finance review.',
        bullet: 'Saves 10+ hours of manual reconciliation monthly',
      },
      {
        id: 'onboarding',
        title: 'Employee Lifecycle',
        headline: 'From Offer Letter to Appraisal in One Record',
        detail:
          'Guide every new teammate through structured onboarding steps, compliance uploads, and annual role progressions cleanly.',
        bullet: 'Unified searchable record for every team member',
      },
      {
        id: 'payroll',
        title: 'Payroll & Policies',
        headline: 'Accurate Payouts With Zero Formula Errors',
        detail:
          'Connect approved leaves, reimbursements, and attendance totals directly into verified monthly cycle exports.',
        bullet: '100% transparent audit trail for finance & HR',
      },
    ],
    howItWorks: [
      {
        step: '01',
        title: 'Import Your Team Roster',
        description: 'Upload your CSV employee list and map departments in minutes.',
      },
      {
        step: '02',
        title: 'Sync Attendance & Leave Rules',
        description: 'Shifts, check-ins, and manager approval flows run automatically.',
      },
      {
        step: '03',
        title: 'Run Clean Payroll Cycles',
        description: 'Review verified monthly summaries and export compliant reports in one click.',
      },
    ],
    comparisonRows: [
      { feature: 'Automated Attendance & Shift Synchronization', legacy: false, mindlyft: true },
      { feature: 'Self-Service Employee Mobile App', legacy: false, mindlyft: true },
      { feature: 'Encrypted Compliance Document Vault', legacy: false, mindlyft: true },
      { feature: 'One-Click Payroll-Ready Cycle Export', legacy: false, mindlyft: true },
      { feature: '10-Day Full Premium Trial Included', legacy: 'N/A', mindlyft: 'Free 10 Days' },
    ],
    pricing: {
      starterPriceMonthly: '₹0',
      starterPriceAnnual: '₹0',
      growthPriceMonthly: '₹199',
      growthPriceAnnual: '₹149',
      enterpriseLabel: 'Custom Enterprise',
      starterFeatures: [
        'Full 10-Day Premium Trial Access',
        'Up to 50 Employee Profiles Included',
        'Attendance Sync + Leave Approval Desk',
        'CSV Import & Guided Setup Assistance',
      ],
      growthFeatures: [
        'Unlimited Shifts & Custom Policies',
        'Encrypted Document Vault & Onboarding',
        'Automated Payroll Cycle Summaries',
        'Employee Self-Service Web & Mobile',
      ],
      enterpriseFeatures: [
        'Unlimited Headcount & Multi-Branch Entities',
        'Biometric & Custom ERP Payroll Connectors',
        'Granular Role Permissions & Audit Logs',
        'Dedicated HR Tech Support Engineer',
      ],
    },
    faqs: [
      {
        q: 'Can we import existing employee spreadsheets into HRMS?',
        a: 'Yes. You can bulk-upload employee profiles, leave balances, and departments via CSV within minutes during your 10-day trial.',
      },
      {
        q: 'Does HRMS support hybrid and shift-based teams?',
        a: 'Yes. Configure office shifts, remote check-ins, and flexible schedules per department with automated attendance calculation.',
      },
      {
        q: 'How is employee data protected?',
        a: 'All records use encrypted storage, strict role-based permissions, and HTTPS/TLS transport security.',
      },
      {
        q: 'What happens after the 10-day premium trial ends?',
        a: 'You can upgrade seamlessly with your existing workspace data intact or export all records with zero lock-in.',
      },
    ],
  },

  crms: {
    slug: 'crms',
    displayTitle: 'CRMS',
    tagline:
      'Capture leads, track every client interaction, automate follow-ups, and accelerate account retention.',
    videoSrc: '/assets/aistudio/mindlyft-with-animated-intro_3d28fdd4.mp4',
    videoCaption: 'CRMS Customer Lifecycle Preview',
    setupTime: '15 Min Setup',
    trialSeats: 'Up to 25 Seats',
    timeSavedNote: 'Client-facing teams lift follow-up consistency by 40% in the first 30 days',
    withoutItems: [
      {
        title: 'Leads Slipping Through Scattered Sheets',
        detail: 'Inbound inquiries sit unassigned in spreadsheets while prospects lose interest.',
        timeCost: '45 min',
      },
      {
        title: 'Forgotten Proposal Follow-Ups',
        detail: 'Account reps rely on memory instead of automated reminders and overdue alerts.',
        timeCost: '40 min',
      },
      {
        title: 'Missing Context Across Handoffs',
        detail: 'Delivery teams never see prior client promises, call notes, or contract milestones.',
        timeCost: '35 min',
      },
    ],
    withItems: [
      {
        title: 'Instant Lead Capture & Assignment',
        detail: 'Every web form, referral, and campaign lead enters routed directly to an owner.',
        timeCost: '0 min',
      },
      {
        title: 'Automated Follow-Up Sequences',
        detail: 'Smart reminders highlight overdue touchpoints, high-priority deals, and renewals.',
        timeCost: '2 min',
      },
      {
        title: 'Shared 360° Account Timeline',
        detail: 'Sales and client success see every call, note, quote, and renewal date together.',
        timeCost: '0 min',
      },
    ],
    featureStack: [
      {
        id: 'crms-capture',
        title: 'Guided Lead Intake & Enrichment',
        description:
          'Capture web inquiries, partner referrals, and campaign leads cleanly with dynamic intake forms that qualify company size, region, and priority before routing.',
        ctaLabel: 'Explore More',
        visualType: 'intake',
        visualData: {
          headerLabel: 'New enterprise inbound inquiries ready for assignment',
          promptText: 'Qualify inbound manufacturing & biotech account leads',
          actionLabel: 'Assign Account',
          cards: [
            { title: 'Apex Manufacturing Ltd', subtitle: 'Pune · Enterprise Suite', badge: 'High Intent' },
            { title: 'Nova Logistics Group', subtitle: 'Mumbai · Demo Requested', badge: 'Verified' },
          ],
        },
      },
      {
        id: 'crms-pipeline',
        title: 'Centralised Client & Follow-Up Console',
        description:
          'Every rep sees today’s priority callbacks, pending proposals, and renewal dates in a clean workspace—zero manual spreadsheet hunting.',
        ctaLabel: 'Explore More',
        visualType: 'tracker',
        visualData: {
          headerLabel: 'Active account stages & scheduled follow-ups',
          actionLabel: 'Schedule Follow-Up',
          cards: [
            { title: 'Vertex Biotech Labs', subtitle: 'Proposal Review · Dr. Kulkarni', badge: 'Due Today' },
            { title: 'Crest Retail Systems', subtitle: 'Renewal Window · 30d Alert', badge: 'Pinned' },
            { title: 'Horizon Mobility', subtitle: 'Technical Walkthrough Done', badge: 'Stage 3' },
          ],
          metrics: [
            { label: 'Active Leads', value: '4,820' },
            { label: 'Follow-Ups Due', value: '38' },
            { label: 'Converted', value: '312' },
          ],
        },
      },
      {
        id: 'crms-hygiene',
        title: 'Prevent Dropped Leads & Stale Accounts',
        description:
          'CRMS monitors response timers, duplicate records, and overdue touchpoints automatically so high-intent client conversations never go cold.',
        ctaLabel: 'Explore More',
        visualType: 'guardrails',
        visualData: {
          headerLabel: 'Account Hygiene Monitor',
          cards: [
            { title: 'First-Response Guard', subtitle: '< 15 Min Inbound SLA', badge: '98% Met' },
            { title: 'Duplicate Contact Scan', subtitle: 'Auto-Merged Domains', badge: 'Clean' },
            { title: '60-Day Renewal Check', subtitle: 'Proactive CS Alert', badge: 'Active' },
          ],
          flowSteps: [
            { role: 'Lead Form', owner: 'Dedup Check', rule: 'Verified clean domain', status: 'Clean' },
            { role: 'Follow-Up', owner: 'SLA Watch', rule: 'Callback under 24h', status: 'On Track' },
            { role: 'Timeline', owner: '360° Sync', rule: 'Notes & quotes linked', status: 'Synced' },
          ],
        },
      },
      {
        id: 'crms-routing',
        title: 'Intelligent Territory & Owner Routing',
        description:
          'Distribute incoming prospects immediately by territory, product interest, or account tier while preserving shared handoffs between sales and customer success.',
        ctaLabel: 'Explore More',
        visualType: 'routing',
        visualData: {
          headerLabel: 'Territory Assignment',
          promptText: 'Enterprise Account · West Region',
          flowSteps: [
            { role: 'Account Exec', owner: 'Priya Verma', rule: 'Pune & Mumbai Cluster', status: 'Assigned' },
            { role: 'Solutions Lead', owner: 'Ravi Sharma', rule: 'Technical Scoping Call', status: 'Booked' },
            { role: 'Client Success', owner: 'Nikhil Kale', rule: 'Post-Sign Onboarding', status: 'Linked' },
          ],
          cards: [],
        },
      },
      {
        id: 'crms-analytics',
        title: 'Lifecycle & Retention Intelligence',
        description:
          'Track stage conversion rates, channel attribution, and client retention health live so leadership spots winning campaigns and expansion windows early.',
        ctaLabel: 'Explore More',
        visualType: 'analytics',
        visualData: {
          headerLabel: 'Pipeline & Retention Metrics',
          actionLabel: 'Inspect Retention',
          metrics: [
            { label: 'Follow-Up Rate', value: '+40%' },
            { label: 'Account Retention', value: '95.4%' },
          ],
          cards: [
            { title: 'Inbound Partner Referrals', subtitle: '42% conversion to active pilot', badge: 'Top Source' },
            { title: 'Enterprise Annual Renewals', subtitle: '18 renewals queued Q2', badge: '96% Safe' },
          ],
        },
      },
    ],
    pillars: [
      {
        id: 'leads',
        title: 'Lead Management',
        headline: 'Easily Assign & Track Every Inquiry',
        detail:
          'Distribute incoming leads cleanly across account reps, monitor response times, and customize pipeline stages around your sales motion.',
        bullet: 'Zero unassigned leads or slow first responses',
      },
      {
        id: 'lifecycle',
        title: 'Account Lifecycle',
        headline: 'Full Client History In One Timeline',
        detail:
          'Keep every email summary, proposal revision, stakeholder contact, and support note unified so account handoffs feel effortless.',
        bullet: 'Shared visibility between Sales & Client Success',
      },
      {
        id: 'retention',
        title: 'Retention & Renewals',
        headline: 'Spot Renewal & Expansion Windows Early',
        detail:
          'Automated 60-day and 30-day alerts ensure key enterprise accounts receive proactive check-ins before contract expiration.',
        bullet: 'Higher retention and predictable expansion revenue',
      },
    ],
    howItWorks: [
      {
        step: '01',
        title: 'Connect Intake & Contacts',
        description: 'Import existing leads via CSV or connect web forms directly in minutes.',
      },
      {
        step: '02',
        title: 'Track Every Stage & Reminder',
        description: 'Reps log touchpoints effortlessly while automated alerts guard follow-ups.',
      },
      {
        step: '03',
        title: 'Close & Retain Accounts',
        description: 'Monitor conversion ratios and manage client renewals from one console.',
      },
    ],
    comparisonRows: [
      { feature: 'Unified Lead, Deal & Client Timeline', legacy: false, mindlyft: true },
      { feature: 'Automated Follow-Up & Renewal Reminders', legacy: false, mindlyft: true },
      { feature: 'Desktop Console + Mobile Rep App', legacy: false, mindlyft: true },
      { feature: 'Zero-Formula Stage Conversion Analytics', legacy: false, mindlyft: true },
      { feature: '10-Day Full Premium Trial Included', legacy: 'N/A', mindlyft: 'Free 10 Days' },
    ],
    pricing: {
      starterPriceMonthly: '₹0',
      starterPriceAnnual: '₹0',
      growthPriceMonthly: '₹249',
      growthPriceAnnual: '₹179',
      enterpriseLabel: 'Custom Enterprise',
      starterFeatures: [
        'Full 10-Day Premium Trial Access',
        'Unlimited Lead & Account Entries',
        'Follow-Up Reminder & Pin System',
        'Shareable Intake Forms Included',
      ],
      growthFeatures: [
        'Everything in 10-Day Trial + Custom Stages',
        'Priority Lead Routing & Team Analytics',
        'Google Sheets & Webhook Auto-Sync',
        'Mobile Companion App for Reps',
      ],
      enterpriseFeatures: [
        'Unlimited Users & Multi-Team Workspaces',
        'Custom ERP & Billing Sync Pipelines',
        'Dedicated Migration & Onboarding Lead',
        'Enterprise SLA & Security Governance',
      ],
    },
    faqs: [
      {
        q: 'How is MindLyft CRMS different from generic spreadsheets?',
        a: 'Spreadsheets require manual updates and miss reminders. CRMS automates lead assignment, follow-up alerts, full client timelines, and conversion tracking.',
      },
      {
        q: 'Can we try both Desktop and Mobile views during the 10-day trial?',
        a: 'Yes. Your 10-day free premium trial unlocks the full desktop management console and mobile companion workflows.',
      },
      {
        q: 'Can we customize stages and status labels?',
        a: 'Yes. Configure custom pipeline stages, priority rules, and color labels to match your exact sales and client workflow.',
      },
      {
        q: 'Is onboarding assistance included?',
        a: 'Yes. Our Pune engineering team provides guided workspace setup and CSV import help during your trial.',
      },
    ],
  },

  erp: {
    slug: 'erp',
    displayTitle: 'ERP',
    tagline:
      'Connect procurement, live inventory allocation, vendor billing, and financial oversight in one ledger.',
    videoSrc: '/assets/aistudio/mindlyft-full-720_61bafedd.mp4',
    videoCaption: 'ERP Operations & Resource Ledger Preview',
    setupTime: '30 Min Setup',
    trialSeats: 'Unlimited Modules',
    timeSavedNote: 'Operations and finance teams close monthly reconciliations 3x faster with ERP',
    withoutItems: [
      {
        title: 'Disconnected Stock & Purchase Sheets',
        detail: 'Inventory counts lag behind procurement orders, causing stockouts or over-buying.',
        timeCost: '55 min',
      },
      {
        title: 'Slow Manual Vendor Approvals',
        detail: 'Purchase requests wait days in email threads with unclear budget impact.',
        timeCost: '45 min',
      },
      {
        title: 'Delayed Cost & Margin Reporting',
        detail: 'Finance takes weeks to reconcile branch expenses, vendor bills, and project budgets.',
        timeCost: '70 min',
      },
    ],
    withItems: [
      {
        title: 'Real-Time Inventory & Branch Sync',
        detail: 'Every PO receipt, transfer, and stock allocation updates live across branches.',
        timeCost: '0 min',
      },
      {
        title: 'Budget-Aware PO Approvals',
        detail: 'Purchase orders check cost center limits automatically before sign-off.',
        timeCost: '2 min',
      },
      {
        title: 'Unified Executive Ledger',
        detail: 'Track payables, receivables, and project unit margins live every single day.',
        timeCost: '1 min',
      },
    ],
    featureStack: [
      {
        id: 'erp-intake',
        title: 'Guided Purchase & Requisition Forms',
        description:
          'ERP uses dynamic category-specific requisition forms that verify vendor codes, branch warehouse targets, and budget centers before a purchase order is raised.',
        ctaLabel: 'Explore More',
        visualType: 'intake',
        visualData: {
          headerLabel: 'Active branch restock & vendor renewal requests',
          promptText: 'Raise Q2 hardware lab procurement for Pune Plant A',
          actionLabel: 'Create Requisition',
          cards: [
            { title: 'Sensor Units · Batch 418', subtitle: 'Pune Plant A · Min Stock Alert', badge: 'Urgent' },
            { title: 'CloudEdge Server Nodes', subtitle: 'HQ Data Center · Pre-Quoted', badge: 'Ready' },
          ],
        },
      },
      {
        id: 'erp-tracker',
        title: 'Centralised Purchase & Stock Tracking',
        description:
          'Procurement, warehouse managers, and finance inspect every open PO, inbound GRN, and inter-branch stock transfer in one synchronized ledger.',
        ctaLabel: 'Explore More',
        visualType: 'tracker',
        visualData: {
          headerLabel: 'Live purchase orders & multi-branch stock moves',
          actionLabel: 'Approve Purchase Order',
          cards: [
            { title: 'PO-2026-418 · Sensor Units', subtitle: 'Precision Components · Pune Plant A', badge: 'Dispatched' },
            { title: 'INV-882 · Branch Transfer', subtitle: 'Mumbai Warehouse → Pune Hub', badge: 'Verified' },
            { title: 'PO-2026-419 · Server Nodes', subtitle: 'Budget Check Passed · Cost Center B', badge: 'Approved' },
          ],
          metrics: [
            { label: 'SKUs Synced', value: '3,410' },
            { label: 'Open POs', value: '42' },
            { label: 'On-Time Vendors', value: '97.8%' },
          ],
        },
      },
      {
        id: 'erp-guardrails',
        title: '3-Way Matching & Spend Guardrails',
        description:
          'Prevent duplicate vendor billing and budget overruns automatically by matching purchase orders, delivery GRNs, and supplier invoices before release.',
        ctaLabel: 'Explore More',
        visualType: 'guardrails',
        visualData: {
          headerLabel: 'Vendor & Invoice Portal',
          cards: [
            { title: 'PO #2026-418 Matched', subtitle: 'Approved Rate Verified', badge: '₹4.2L' },
            { title: 'GRN Warehouse Receipt', subtitle: '120 Units Scanned at Dock', badge: '100%' },
            { title: 'GST Tax Compliance', subtitle: 'Supplier GSTIN Validated', badge: 'Passed' },
          ],
          flowSteps: [
            { role: 'PO', owner: 'Approved Order', rule: 'Rate & quantity locked', status: 'Verified' },
            { role: 'GRN', owner: 'Dock Receipt', rule: '120/120 items logged', status: 'Matched' },
            { role: 'Invoice', owner: 'Payable Sync', rule: 'Cleared for payout', status: 'Approved' },
          ],
        },
      },
      {
        id: 'erp-routing',
        title: 'Multi-Tier PO & Budget Routing',
        description:
          'Automatically route requisitions to branch managers, procurement heads, or finance controllers based on spend thresholds and project budgets.',
        ctaLabel: 'Explore More',
        visualType: 'routing',
        visualData: {
          headerLabel: 'Budget Routing',
          promptText: 'Capital Equipment · ₹4.8L Spend',
          flowSteps: [
            { role: 'Plant Manager', owner: 'Rohan Deshmukh', rule: 'Technical spec approval', status: 'Approved' },
            { role: 'Procurement', owner: 'Mahesh Shinde', rule: 'Vendor quote verified', status: 'Approved' },
            { role: 'Finance Controller', owner: 'Pooja Ahire', rule: 'Spend > ₹2.5L threshold', status: 'Pending' },
          ],
          cards: [],
        },
      },
      {
        id: 'erp-analytics',
        title: 'Live Margin & Cost Center Intelligence',
        description:
          'Give finance and executive leadership real-time visibility into unit margins, supplier reliability, and remaining branch budgets right on the approval screen.',
        ctaLabel: 'Explore More',
        visualType: 'analytics',
        visualData: {
          headerLabel: 'Cost Center & Spend Analytics',
          actionLabel: 'Inspect Ledger',
          metrics: [
            { label: 'Budget Headroom', value: '₹18.4L' },
            { label: 'Close Speed', value: '3x Faster' },
          ],
          cards: [
            { title: 'Pune Plant A Operations', subtitle: '82% quarterly budget utilized', badge: 'On Budget' },
            { title: 'Precision Components Vendor', subtitle: '99.1% on-time delivery score', badge: 'Tier 1' },
          ],
        },
      },
    ],
    pillars: [
      {
        id: 'procurement',
        title: 'Procurement Control',
        headline: 'Budget Clarity Before Every Purchase',
        detail:
          'Route vendor quotes and purchase orders through clear budget limits so leadership controls spend proactively.',
        bullet: 'Eliminates unapproved or duplicate purchases',
      },
      {
        id: 'inventory',
        title: 'Inventory Sync',
        headline: 'Live Stock Across Every Warehouse',
        detail:
          'Track inbound shipments, branch allocations, and automated reorder thresholds without manual stock spreadsheets.',
        bullet: 'Zero stockout surprises across scaling branches',
      },
      {
        id: 'finance',
        title: 'Unified Ledger',
        headline: 'Connect Operations Directly to Finance',
        detail:
          'Merge vendor bills, invoices, and project cost centers into clean executive financial visibility every day.',
        bullet: '3x faster month-end reconciliation cycles',
      },
    ],
    howItWorks: [
      {
        step: '01',
        title: 'Import SKUs, Vendors & Branches',
        description: 'Load your catalog, warehouses, and cost centers cleanly using CSV templates.',
      },
      {
        step: '02',
        title: 'Automate POs & Stock Movements',
        description: 'Every order and dispatch updates inventory and financial commitments live.',
      },
      {
        step: '03',
        title: 'Track Margins & Scale Branches',
        description: 'Monitor cost center health and close monthly ledgers with zero guesswork.',
      },
    ],
    comparisonRows: [
      { feature: 'Real-Time Multi-Branch Inventory Sync', legacy: false, mindlyft: true },
      { feature: 'Automated Purchase Order Approval Limits', legacy: false, mindlyft: true },
      { feature: 'Unified Cost Center & Margin Tracking', legacy: false, mindlyft: true },
      { feature: 'Verified Timestamp Audit Ledger', legacy: false, mindlyft: true },
      { feature: '10-Day Full Premium Trial Included', legacy: 'N/A', mindlyft: 'Free 10 Days' },
    ],
    pricing: {
      starterPriceMonthly: '₹0',
      starterPriceAnnual: '₹0',
      growthPriceMonthly: '₹499',
      growthPriceAnnual: '₹349',
      enterpriseLabel: 'Custom Enterprise',
      starterFeatures: [
        'Full 10-Day Premium Trial Access',
        'Inventory, Procurement & Vendor Modules',
        'Sandbox Dataset + Custom Catalog Import',
        'Guided Architecture Setup Call',
      ],
      growthFeatures: [
        'Multi-Warehouse Live Stock Sync',
        'Automated Low-Stock & PO Workflows',
        'Project Cost Center & Margin Reports',
        'API Webhooks + Priority Support',
      ],
      enterpriseFeatures: [
        'Multi-Entity Consolidation & Custom Ledgers',
        'Dedicated VPC Deployment & SSO',
        'Custom Hardware / Barcode Integrations',
        'Dedicated Systems Architect in Pune',
      ],
    },
    faqs: [
      {
        q: 'Can MindLyft ERP manage multiple branches or warehouses?',
        a: 'Yes. Track live stock balances, inter-branch transfers, and branch-level purchase approvals inside one unified workspace.',
      },
      {
        q: 'Does the 10-day free trial include full ERP modules?',
        a: 'Yes. Procurement, inventory synchronization, vendor ledgers, and executive reporting are fully unlocked for 10 days.',
      },
      {
        q: 'Can we import our existing item catalog and vendor list?',
        a: 'Yes. Built-in CSV import tools let you bring in SKUs, vendor records, and opening balances in under 30 minutes.',
      },
      {
        q: 'Does it connect with MindLyft Department Monitoring and HRMS?',
        a: 'Yes. All MindLyft AI enterprise products share unified architecture for cross-platform visibility.',
      },
    ],
  },

  'department-monitoring-system': {
    slug: 'department-monitoring-system',
    displayTitle: 'Department Monitoring System',
    tagline:
      'Gain live operational visibility across departmental milestones, sprint velocity, and workload balance.',
    videoSrc: '/assets/aistudio/mindlyft-with-animated-intro_3d28fdd4.mp4',
    videoCaption: 'Department Telemetry & Velocity Preview',
    setupTime: '15 Min Setup',
    trialSeats: 'Up to 10 Units',
    timeSavedNote: 'Leadership cuts status meetings by 65% with automated unit telemetry digests',
    withoutItems: [
      {
        title: 'Endless Weekly Status Meetings',
        detail: 'Department heads spend hours building slide decks just to summarize progress.',
        timeCost: '60 min',
      },
      {
        title: 'Hidden Cross-Unit Bottlenecks',
        detail: 'One team gets overloaded while another waits blindly on delayed handoffs.',
        timeCost: '45 min',
      },
      {
        title: 'Fragmented KPI Definitions',
        detail: 'Engineering, sales, and support measure delivery using incompatible sheets.',
        timeCost: '40 min',
      },
    ],
    withItems: [
      {
        title: 'Live Cross-Department Scorecards',
        detail: 'Track sprint velocity, SLA targets, and deliverable health in one executive view.',
        timeCost: '0 min',
      },
      {
        title: 'Early Workload & Blocker Alerts',
        detail: 'Spot overloaded units and stalled dependencies days before deadlines slip.',
        timeCost: '2 min',
      },
      {
        title: 'Automated Weekly Readiness Digests',
        detail: 'Executive briefings compile automatically every Friday with zero slide prep.',
        timeCost: '0 min',
      },
    ],
    featureStack: [
      {
        id: 'dms-intake',
        title: 'Standardised Unit KPI & Sprint Check-Ins',
        description:
          'Department heads configure weekly milestones and deliverable targets in structured check-in templates—eliminating sprawling spreadsheets and status slide prep.',
        ctaLabel: 'Explore More',
        visualType: 'intake',
        visualData: {
          headerLabel: 'Weekly department milestone check-ins ready for review',
          promptText: 'Compile Friday readiness digest across AI Lab & Delivery',
          actionLabel: 'Publish KPI Pulse',
          cards: [
            { title: 'AI Lab & Applied ML', subtitle: '18 Active Sprints · 96% On-Track', badge: 'Verified' },
            { title: 'Robotics Hardware Lab', subtitle: '9 Lab Builds · QA Check Today', badge: 'Review' },
          ],
        },
      },
      {
        id: 'dms-tracker',
        title: 'Centralised Cross-Department Matrix',
        description:
          'Founders and COOs view every department’s active deliverables, sprint throughput, and milestone completion in one calm executive dashboard.',
        ctaLabel: 'Explore More',
        visualType: 'tracker',
        visualData: {
          headerLabel: 'Live execution pulse across organizational units',
          actionLabel: 'Generate Digest',
          cards: [
            { title: 'Enterprise Software Unit', subtitle: '24 Deliverables · Lead: Mahesh Shinde', badge: '94% SLA' },
            { title: 'Client Success & Ops', subtitle: '32 Onboarding Tracks · Lead: Pooja Ahire', badge: '98% SLA' },
            { title: 'Robotics & Hardware', subtitle: 'QA Benchmark Stage · Lead: Tushar Kute', badge: 'Active' },
          ],
          metrics: [
            { label: 'Active Units', value: '8' },
            { label: 'On-Track', value: '94.6%' },
            { label: 'Velocity', value: '+18%' },
          ],
        },
      },
      {
        id: 'dms-guardrails',
        title: 'Spot Capacity Overload & Blockers Early',
        description:
          'Automated dependency checks highlight stalled inter-department handoffs and over-allocated teams days before launch timelines are put at risk.',
        ctaLabel: 'Explore More',
        visualType: 'guardrails',
        visualData: {
          headerLabel: 'Capacity & Dependency Guard',
          cards: [
            { title: 'Sprint Capacity Load', subtitle: 'Engineering within 85% ceiling', badge: 'Balanced' },
            { title: 'Cross-Unit Handoff SLA', subtitle: 'QA → Release < 6 Hours', badge: 'Healthy' },
            { title: 'Blocker Escalation', subtitle: '3 Dependencies Flagged Early', badge: 'Tracked' },
          ],
          flowSteps: [
            { role: 'Capacity', owner: 'Load Monitor', rule: 'No team above 90% load', status: 'Safe' },
            { role: 'Handoff', owner: 'Unit Sync', rule: 'Dependencies mapped', status: 'Linked' },
            { role: 'Readiness', owner: 'Digest Engine', rule: 'Friday briefing ready', status: 'Verified' },
          ],
        },
      },
      {
        id: 'dms-routing',
        title: 'Automated Blocker Escalation Routing',
        description:
          'Whenever a cross-team dependency stalls, Department Monitoring System notifies the blocking lead and department head automatically—keeping deliveries moving.',
        ctaLabel: 'Explore More',
        visualType: 'routing',
        visualData: {
          headerLabel: 'Dependency Escalation',
          promptText: 'Client Release · Hardware QA Blocker',
          flowSteps: [
            { role: 'Robotics Lead', owner: 'Tushar Kute', rule: 'Hardware sign-off pending', status: 'Notified' },
            { role: 'Software Lead', owner: 'Mahesh Shinde', rule: 'Integration staging ready', status: 'Aligned' },
            { role: 'Executive Ops', owner: 'Ashish Pandey', rule: 'Launch readiness check', status: 'Approved' },
          ],
          cards: [],
        },
      },
      {
        id: 'dms-analytics',
        title: 'Multi-Quarter Velocity & Trend Insights',
        description:
          'Inspect historical delivery trends, departmental KPI benchmarks, and seasonal workload spikes right inside one executive analytics sheet.',
        ctaLabel: 'Explore More',
        visualType: 'analytics',
        visualData: {
          headerLabel: 'Department Velocity Trends',
          actionLabel: 'Inspect Benchmarks',
          metrics: [
            { label: 'Meetings Cut', value: '65%' },
            { label: 'On-Time Ship', value: '94.6%' },
          ],
          cards: [
            { title: 'AI Lab & Engineering', subtitle: '+22% sprint throughput vs Q1', badge: 'Top Unit' },
            { title: 'Enterprise Delivery Ops', subtitle: 'Zero missed launch milestones', badge: '100% SLA' },
          ],
        },
      },
    ],
    pillars: [
      {
        id: 'telemetry',
        title: 'Unit Telemetry',
        headline: 'See Every Department Without Micromanaging',
        detail:
          'Give founders and COOs calm, factual visibility into milestone completion and SLA health across all business units.',
        bullet: 'Replaces fragmented weekly status slide decks',
      },
      {
        id: 'blockers',
        title: 'Blocker Detection',
        headline: 'Fix Stalled Handoffs Days Earlier',
        detail:
          'Automated velocity checks highlight bottlenecks between engineering, QA, and client delivery before timelines slip.',
        bullet: 'Keeps cross-functional launches predictable',
      },
      {
        id: 'capacity',
        title: 'Load Balancing',
        headline: 'Protect Team Focus & Sustainable Velocity',
        detail:
          'Spot overloaded units quickly and balance upcoming deliverables across available capacity.',
        bullet: 'Higher on-time delivery with healthier teams',
      },
    ],
    howItWorks: [
      {
        step: '01',
        title: 'Define Units & Key Milestones',
        description: 'Select departments and configure core delivery KPIs in 15 minutes.',
      },
      {
        step: '02',
        title: 'Stream Live Execution Signals',
        description: 'Watch milestone progress and blocker alerts update automatically.',
      },
      {
        step: '03',
        title: 'Lead With Weekly Clarity',
        description: 'Receive automated readiness digests and keep every team aligned.',
      },
    ],
    comparisonRows: [
      { feature: 'Real-Time Cross-Department Scorecards', legacy: false, mindlyft: true },
      { feature: 'Automated Bottleneck & Overload Alerts', legacy: false, mindlyft: true },
      { feature: 'Zero-Slide Executive Weekly Digests', legacy: false, mindlyft: true },
      { feature: 'Milestone & Dependency Mapping', legacy: false, mindlyft: true },
      { feature: '10-Day Full Premium Trial Included', legacy: 'N/A', mindlyft: 'Free 10 Days' },
    ],
    pricing: {
      starterPriceMonthly: '₹0',
      starterPriceAnnual: '₹0',
      growthPriceMonthly: '₹349',
      growthPriceAnnual: '₹249',
      enterpriseLabel: 'Custom Enterprise',
      starterFeatures: [
        'Full 10-Day Premium Trial Access',
        'Monitor Up to 10 Business Units',
        'Live Bottleneck Alerts & KPI Templates',
        'Guided Onboarding Session Included',
      ],
      growthFeatures: [
        'Unlimited Departments & Custom Scorecards',
        'Automated Weekly Leadership Digests',
        'Capacity & Workload Heatmap Views',
        'API Connectors + Priority Support',
      ],
      enterpriseFeatures: [
        'Multi-Organization Executive Rollups',
        'ERP, HRMS & Issue Tracker Integrations',
        'SSO / SAML + Custom Governance Controls',
        'Dedicated Solutions Architect in Pune',
      ],
    },
    faqs: [
      {
        q: 'Does Department Monitoring System track individual keystrokes or activity?',
        a: 'No. It focuses strictly on departmental milestones, delivery velocity, SLA health, and workload balance without intrusive surveillance.',
      },
      {
        q: 'How many departments can we set up during the 10-day free trial?',
        a: 'Up to 10 complete organizational units with custom KPI scorecards and automated leadership digests.',
      },
      {
        q: 'Can each department define its own KPIs?',
        a: 'Yes. Engineering, sales, support, and operations can track bespoke unit metrics while rolling up into unified leadership views.',
      },
      {
        q: 'Is setup fast for non-technical managers?',
        a: 'Yes. Built-in templates let department leads configure milestones in under 15 minutes.',
      },
    ],
  },

  'sales-tracker': {
    slug: 'sales-tracker',
    displayTitle: 'Sales Tracker',
    tagline:
      'Turn daily outreach, stage velocity, and rep activity into accurate, actionable revenue forecasts.',
    videoSrc: '/assets/aistudio/mindlyft-full-720_61bafedd.mp4',
    videoCaption: 'Sales Intelligence & Pipeline Forecast Preview',
    setupTime: '10 Min Setup',
    trialSeats: 'Up to 25 Reps',
    timeSavedNote: 'Revenue teams improve stage-to-close velocity by 32% with live pipeline clarity',
    withoutItems: [
      {
        title: 'Guesswork Monthly Revenue Forecasts',
        detail: 'Founders chase individual reps every week trying to stitch together real pipeline.',
        timeCost: '50 min',
      },
      {
        title: 'Stale Deals Hiding In Columns',
        detail: 'Dead deals sit in proposal stage for months, inflating projected targets.',
        timeCost: '35 min',
      },
      {
        title: 'Zero Attribution Across Channels',
        detail: 'Unclear which outreach cadences, campaigns, or territories drive closed revenue.',
        timeCost: '40 min',
      },
    ],
    withItems: [
      {
        title: 'Live Weighted Revenue Curves',
        detail: 'Open Sales Tracker to see exact quota attainment, weighted pipeline, and close pace.',
        timeCost: '1 min',
      },
      {
        title: 'Automated Stale-Deal Nudges',
        detail: 'Highlight cooling deals early and prompt reps with clear next follow-up steps.',
        timeCost: '0 min',
      },
      {
        title: 'Source & Rep Performance Clarity',
        detail: 'Attribute every closed deal cleanly to channels, regions, and rep activity.',
        timeCost: '0 min',
      },
    ],
    featureStack: [
      {
        id: 'sales-intake',
        title: '30-Second Guided Deal & Call Logging',
        description:
          'Account reps log qualified opportunities, deal value, expected close quarter, and next follow-up actions in seconds using dynamic pipeline forms.',
        ctaLabel: 'Explore More',
        visualType: 'intake',
        visualData: {
          headerLabel: 'Qualified deals entering Q2 weighted pipeline',
          promptText: 'Log proposal milestone & forecast probability for enterprise deals',
          actionLabel: 'Log Deal Update',
          cards: [
            { title: 'FinTech AI Suite · ₹38L', subtitle: 'Mumbai · 90% Closing Stage', badge: 'Arjun Nair' },
            { title: 'Multi-Plant ERP · ₹26L', subtitle: 'Pune · 75% Negotiation', badge: 'Kriti Sharma' },
          ],
        },
      },
      {
        id: 'sales-tracker',
        title: 'Centralised Quota & Pipeline Tracking',
        description:
          'Sales managers and reps share one live view of active deals, daily outreach volume, and stage progression without weekly status chase calls.',
        ctaLabel: 'Explore More',
        visualType: 'tracker',
        visualData: {
          headerLabel: 'Active opportunities & stage-to-close velocity',
          actionLabel: 'Promote Stage',
          cards: [
            { title: 'FinTech AI Automation Suite', subtitle: 'Mumbai Enterprise · Closing 90%', badge: 'High' },
            { title: 'Healthcare RAG Copilot', subtitle: 'Bengaluru SaaS · Proposal 60%', badge: 'Active' },
            { title: 'Retail Analytics Workspace', subtitle: 'Delhi NCR · Discovery 35%', badge: 'Warm' },
          ],
          metrics: [
            { label: 'Weighted Pipeline', value: '₹2.4Cr' },
            { label: 'Quota Attained', value: '112%' },
            { label: 'Win Rate', value: '34.8%' },
          ],
        },
      },
      {
        id: 'sales-guardrails',
        title: 'Catch Cooling Deals & Forecast Risk Early',
        description:
          'Sales Tracker flags stagnant proposals lacking recent client touchpoints and strips inflated close dates out of weighted quarterly projections.',
        ctaLabel: 'Explore More',
        visualType: 'guardrails',
        visualData: {
          headerLabel: 'Forecast Hygiene Desk',
          cards: [
            { title: 'Stale Deal Radar', subtitle: 'Flagged > 7 Days Without Call', badge: '2 Alerts' },
            { title: 'Weighted Probability Lock', subtitle: 'Backed by Historical Win Rate', badge: '34.8%' },
            { title: 'Next-Step Enforcement', subtitle: '100% Deals Carry Due Date', badge: 'Verified' },
          ],
          flowSteps: [
            { role: 'Activity', owner: 'Touchpoint Check', rule: 'Call logged in last 5d', status: 'Healthy' },
            { role: 'Stage Gate', owner: 'Forecast Weight', rule: 'Verified buyer timeline', status: 'Locked' },
            { role: 'Commit', owner: 'Quarter Rollup', rule: 'Zero inflated targets', status: 'Accurate' },
          ],
        },
      },
      {
        id: 'sales-routing',
        title: 'Smart Territory & Deal Escalation Routing',
        description:
          'Route high-value enterprise opportunities automatically to senior closers, solutions architects, and discount approvers as deals cross value thresholds.',
        ctaLabel: 'Explore More',
        visualType: 'routing',
        visualData: {
          headerLabel: 'Deal Desk Routing',
          promptText: 'Enterprise Contract > ₹25L ARR',
          flowSteps: [
            { role: 'Account Exec', owner: 'Arjun Nair', rule: 'Discovery & Demo complete', status: 'Completed' },
            { role: 'Sales Director', owner: 'Kriti Sharma', rule: 'Commercial terms review', status: 'Approved' },
            { role: 'Executive Sign-Off', owner: 'Rohan Joshi', rule: 'Multi-year SLA pricing', status: 'Ready' },
          ],
          cards: [],
        },
      },
      {
        id: 'sales-analytics',
        title: 'Revenue Forecasting & Attribution Live',
        description:
          'Inspect weighted revenue curves, average deal cycle duration, and best-performing acquisition channels directly inside one clear forecasting workspace.',
        ctaLabel: 'Explore More',
        visualType: 'analytics',
        visualData: {
          headerLabel: 'Revenue Forecast & Channel Mix',
          actionLabel: 'Inspect Forecast',
          metrics: [
            { label: 'Avg Deal Cycle', value: '18 Days' },
            { label: 'Close Velocity', value: '+32%' },
          ],
          cards: [
            { title: 'West India Enterprise Pod', subtitle: '118% quota attainment · ₹1.4Cr closed', badge: '#1 Pod' },
            { title: 'Direct Partner Inbound', subtitle: '14-day average close cycle', badge: '38% Win' },
          ],
        },
      },
    ],
    pillars: [
      {
        id: 'velocity',
        title: 'Stage Velocity',
        headline: 'Spot Where Deals Accelerate or Stall',
        detail:
          'Track exact stage-to-stage conversion percentages so sales leaders focus coaching where it drives immediate revenue.',
        bullet: 'Compresses average sales cycles by up to 32%',
      },
      {
        id: 'quota',
        title: 'Quota Clarity',
        headline: 'Motivating, Transparent Team Targets',
        detail:
          'Give every rep and manager real-time clarity on daily activity benchmarks and monthly attainment pacing.',
        bullet: 'Consistent pipeline hygiene without nagging',
      },
      {
        id: 'forecast',
        title: 'Revenue Forecasting',
        headline: 'Predictable Quarterly Growth Modeling',
        detail:
          'Replace optimistic gut feelings with weighted deal probabilities backed by historical conversion data.',
        bullet: 'Board-ready forecasts updated automatically',
      },
    ],
    howItWorks: [
      {
        step: '01',
        title: 'Set Quotas & Pipeline Stages',
        description: 'Import deals and configure target milestones in under 10 minutes.',
      },
      {
        step: '02',
        title: 'Track Outreach & Stage Moves',
        description: 'Reps log updates cleanly while automated nudges prevent stale deals.',
      },
      {
        step: '03',
        title: 'Forecast & Hit Revenue Targets',
        description: 'Monitor live attainment curves and scale winning channels consistently.',
      },
    ],
    comparisonRows: [
      { feature: 'Weighted Revenue & Quota Forecasting', legacy: false, mindlyft: true },
      { feature: 'Stage-by-Stage Conversion Velocity', legacy: false, mindlyft: true },
      { feature: 'Automated Stale-Deal Follow-Up Alerts', legacy: false, mindlyft: true },
      { feature: 'Unified Desktop + Mobile Sales App', legacy: false, mindlyft: true },
      { feature: '10-Day Full Premium Trial Included', legacy: 'N/A', mindlyft: 'Free 10 Days' },
    ],
    pricing: {
      starterPriceMonthly: '₹0',
      starterPriceAnnual: '₹0',
      growthPriceMonthly: '₹249',
      growthPriceAnnual: '₹179',
      enterpriseLabel: 'Custom Enterprise',
      starterFeatures: [
        'Full 10-Day Premium Trial Access',
        'Up to 25 Sales Reps & Unlimited Deals',
        'Weighted Forecast & Quota Views',
        'No Credit Card Required to Start',
      ],
      growthFeatures: [
        'Full Territory & Attribution Analytics',
        'Automated Stale-Deal Follow-Up Engine',
        'CRMS & Spreadsheet Two-Way Sync',
        'Mobile Sales Companion Included',
      ],
      enterpriseFeatures: [
        'Multi-Region Revenue Rollups & Forecasting',
        'Custom ERP Invoicing & Commission Hooks',
        'Dedicated Onboarding & Migration Engineer',
        'Enterprise SLA & Role Permissions',
      ],
    },
    faqs: [
      {
        q: 'Can we use Sales Tracker standalone or alongside MindLyft CRMS?',
        a: 'Both. Sales Tracker works right out of the box standalone and syncs natively with MindLyft CRMS whenever you connect them.',
      },
      {
        q: 'How fast can sales reps start logging deals?',
        a: 'Setup takes around 10 minutes, and reps can log calls, stage updates, and reminders in seconds from desktop or mobile.',
      },
      {
        q: 'Are quota boards and forecasting unlocked in the 10-day trial?',
        a: 'Yes. Every feature including weighted forecasting, channel attribution, and up to 25 rep seats is unlocked during the 10-day premium trial.',
      },
      {
        q: 'Can we switch between monthly and annual billing later?',
        a: 'Yes. Organizations can switch plans or export their full pipeline dataset at any point with zero lock-in.',
      },
    ],
  },
};
