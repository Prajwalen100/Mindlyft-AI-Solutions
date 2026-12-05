import type {
  DepartmentItem,
  PortfolioItem,
  ProductItem,
  ServiceItem,
  TeamMember,
} from '../types';
import srijanPhoto from '../assets/images/people/srijan_pal_singh.jpg';
import poojaPhoto from '../assets/images/people/pooja_ahire.jpg';
import maheshPhoto from '../assets/images/people/mahesh_shinde.jpg';
import ashishPhoto from '../assets/images/people/ashish_pandey.jpg';
import tusharPhoto from '../assets/images/people/tushar_kute.png';
import lucianPhoto from '../assets/images/people/lucian_ngeze.jpg';
import abhishekPhoto from '../assets/images/client_portrait_one_1796040812741.jpg';
import prajwalPhoto from '../assets/images/client_portrait_three_1796040813119.jpg';

import aboutCoreImg from '../assets/images/about_ai_core_1795861591658.jpg';
import aiLabImg from '../assets/images/dept_ai_lab_1795861592932.jpg';
import roboticsImg from '../assets/images/dept_robotics_1795861593103.jpg';
import dronesImg from '../assets/images/dept_drones_1795861593749.jpg';
import appDevImg from '../assets/images/dept_app_dev_1796290020392.jpg';
import softwareAppImg from '../assets/images/dept_software_app_1795861593767.jpg';
import prototypingImg from '../assets/images/dept_prototyping_1795861594301.jpg';
import caseClevrrImg from '../assets/images/case_clevrr_ai_1796293390092.jpg';
import caseDevionxImg from '../assets/images/case_devionx_tech_1796293389598.jpg';
import caseVrampImg from '../assets/images/case_vramp_automation_1796293390649.jpg';
import caseRovelImg from '../assets/images/case_rovel_drives_1796293391114.jpg';
import caseDermaImg from '../assets/images/case_derma_clinic_1796293392094.jpg';
import caseEnterpriseImg from '../assets/images/case_enterprise_grid_1796293392150.jpg';
import caseRadarImg from '../assets/images/delivery_audit_radar_1796290685645.jpg';
import caseArchImg from '../assets/images/delivery_architecture_grid_1796290685626.jpg';
import caseCoreImg from '../assets/images/delivery_engineering_core_1796290687508.jpg';

export const IMAGES = {
  aboutCore: aboutCoreImg,
  aiLab: aiLabImg,
  robotics: roboticsImg,
  drones: dronesImg,
  appDev: appDevImg,
  softwareApp: softwareAppImg,
  prototyping: prototypingImg,
} as const;

export const PARTNER_SLOTS = [
  {
    category: 'Strategic Partners',
    name: 'Approved Strategic Partner Slot',
    note: 'Reserved for verified strategic partner logo',
  },
  {
    category: 'Technology Collaborators',
    name: 'Approved Technology Collaborator Slot',
    note: 'Reserved for verified technology collaborator logo',
  },
  {
    category: 'Academic Collaborations',
    name: 'Approved Academic Institution Slot',
    note: 'Reserved for verified academic research partner',
  },
  {
    category: 'Innovation Ecosystem',
    name: 'Approved Innovation Ecosystem Slot',
    note: 'Reserved for verified incubator or ecosystem ally',
  },
];

export const FUTURE_CAPABILITIES = [
  {
    id: 'ai',
    number: '01',
    title: 'Artificial Intelligence',
    summary: 'Applied machine learning, generative AI, and agentic reasoning tailored for enterprise workflows.',
    detail:
      'From custom domain models to multi-agent orchestration, we design transparent AI systems that accelerate decision-making without disrupting existing operations.',
  },
  {
    id: 'automation',
    number: '02',
    title: 'Intelligent Automation',
    summary: 'End-to-end process orchestration that removes repetitive operational bottlenecks.',
    detail:
      'We connect data pipelines, document intelligence, and human-in-the-loop approvals so teams spend less time on manual coordination and more on strategy.',
  },
  {
    id: 'robotics',
    number: '03',
    title: 'Robotics and Smart Systems',
    summary: 'Hardware-software integration bridging autonomous robotics, sensors, and edge compute.',
    detail:
      'Our engineering labs pair kinematic control with real-time computer vision to deploy dependable robotic and aerial systems in physical environments.',
  },
  {
    id: 'rd',
    number: '04',
    title: 'Research and Development',
    summary: 'Continuous experimentation from early scientific hypothesis to testable physical or software prototypes.',
    detail:
      'Dedicated R&D tracks validate emerging architectures, sensor fusion, and novel human-machine interfaces before committing to full-scale rollout.',
  },
  {
    id: 'transformation',
    number: '05',
    title: 'Digital Transformation',
    summary: 'Unified cloud platforms, custom enterprise software, and modern mobile experiences.',
    detail:
      'We modernize fragmented legacy systems into cohesive, API-first software platforms engineered for security, clarity, and long-term scale.',
  },
];

export const DEPARTMENTS: DepartmentItem[] = [
  {
    slug: 'ai-lab',
    index: '01',
    title: 'AI Lab',
    tagline: 'Applied Intelligence, Agentic Systems & Computer Vision',
    description:
      'Artificial Intelligence, Machine Learning, Deep Learning, Generative AI, Agentic AI, Computer Vision, and intelligent automation.',
    longDescription:
      'The MindLyft AI Lab serves as our applied research and model engineering engine. We build reliable machine learning pipelines, domain-adapted generative AI assistants, autonomous agent workflows, and real-time computer vision models designed for measurable business clarity.',
    image: IMAGES.aiLab,
    focusAreas: [
      'Machine Learning & Predictive Modelling',
      'Deep Learning & Neural Architectures',
      'Generative AI & Retrieval Systems',
      'Agentic AI Workflow Orchestration',
      'Computer Vision & Visual Inspection',
      'Intelligent Process Automation',
    ],
    deliverables: [
      'Production-ready inference APIs and model evaluation harnesses',
      'Private enterprise knowledge assistants with role-aware access',
      'Automated visual quality and spatial detection pipelines',
    ],
    architectureHighlights: [
      'Human-in-the-loop verification checkpoints',
      'Deterministic guardrails around generative outputs',
      'Modular deployment across cloud and edge environments',
    ],
  },
  {
    slug: 'robotics',
    index: '02',
    title: 'Robotics',
    tagline: 'Mechatronics, Sensor Fusion & Autonomous Control',
    description:
      'Robotics engineering, intelligent robotic systems, automation, sensors, and hardware-software integration.',
    longDescription:
      'Our Robotics division bridges mechanical design, embedded control firmware, and AI perception. We engineer intelligent robotic manipulators, autonomous mobile platforms, and synchronized sensor arrays built for dependable real-world operation.',
    image: IMAGES.robotics,
    focusAreas: [
      'Robotic Kinematics & Motion Planning',
      'Embedded Firmware & Actuation Control',
      'LiDAR, Depth & Tactile Sensor Integration',
      'Hardware-Software Telemetry Bridges',
      'Automated Workcell Orchestration',
    ],
    deliverables: [
      'Custom robotic automation prototypes and control stacks',
      'Real-time telemetry dashboards and safety interlocks',
      'Simulation-to-hardware validation pipelines',
    ],
    architectureHighlights: [
      'Low-latency closed-loop feedback systems',
      'Modular ROS-compatible software interfaces',
      'Safety-first physical envelope monitoring',
    ],
  },
  {
    slug: 'drones',
    index: '03',
    title: 'Drones',
    tagline: 'UAV Engineering, Aerial Intelligence & Autonomous Flight',
    description:
      'Drone technology, UAV development, aerial intelligence, autonomous navigation, and computer vision applications.',
    longDescription:
      'MindLyft AI Drones develops unmanned aerial systems equipped with onboard perception and autonomous mission planning. From precision mapping and infrastructure inspection to aerial telemetry, we turn flight data into actionable operational intelligence.',
    image: IMAGES.drones,
    focusAreas: [
      'Custom UAV Airframe & Payload Integration',
      'Autonomous Waypoint & Obstacle Navigation',
      'Onboard Computer Vision & Edge Inference',
      'Aerial Mapping, Photogrammetry & Inspection',
      'Ground Control & Fleet Telemetry Software',
    ],
    deliverables: [
      'Autonomous inspection flight workflows and mission planners',
      'Real-time aerial video analytics and anomaly tagging',
      'Integrated ground station dashboards linked to enterprise software',
    ],
    architectureHighlights: [
      'Redundant flight-controller telemetry validation',
      'Edge-accelerated vision inference in flight',
      'Seamless sync with enterprise monitoring platforms',
    ],
  },
  {
    slug: 'app-development',
    index: '04',
    title: 'App Development',
    tagline: 'iOS, Android & AI-Powered Cross-Platform Experiences',
    description:
      'Modern mobile application development, Android applications, iOS applications, cross-platform solutions, and AI-powered applications.',
    longDescription:
      'Our App Development team crafts fast, intuitive mobile applications for iOS, Android, and cross-platform ecosystems. Every app is engineered with clean architecture, offline resilience, and native AI capabilities that feel effortless to end users.',
    image: IMAGES.appDev,
    focusAreas: [
      'Native iOS & Android Engineering',
      'Cross-Platform Mobile Architecture',
      'AI-Powered Mobile Workflows & Voice/Vision UX',
      'Secure Offline-First Data Synchronization',
      'Enterprise Field & Workforce Companion Apps',
    ],
    deliverables: [
      'Production iOS and Android applications with unified design systems',
      'Mobile telemetry, push notification, and secure auth integration',
      'Continuous release pipelines and automated UI verification',
    ],
    architectureHighlights: [
      'Responsive 60fps interfaces with accessible touch ergonomics',
      'End-to-end encrypted API communication',
      'Tight integration with backend ERP, CRM, and monitoring suites',
    ],
  },
  {
    slug: 'software-development',
    index: '05',
    title: 'Software Development',
    tagline: 'Enterprise Platforms, Cloud Systems & Intelligent APIs',
    description:
      'Custom software, enterprise applications, web development, cloud-based systems, APIs, and intelligent business platforms.',
    longDescription:
      'Software Development at MindLyft AI delivers custom web platforms, scalable cloud backends, and integrated enterprise systems. We design clean, maintainable codebases that connect disparate business workflows into a single dependable source of truth.',
    image: IMAGES.softwareApp,
    focusAreas: [
      'Custom Enterprise Web Applications',
      'Scalable Cloud & Microservice Architectures',
      'REST & Event-Driven API Ecosystems',
      'Role-Based Access & Data Governance',
      'Legacy System Modernization',
    ],
    deliverables: [
      'Full-stack web platforms built with TypeScript and modern cloud tooling',
      'Automated CI/CD pipelines, audit logging, and observability',
      'Unified enterprise portals connecting internal departments',
    ],
    architectureHighlights: [
      'Zero-trust API authentication and input validation',
      'High-availability database schema design',
      'Clean modular UI engineered for daily operational clarity',
    ],
  },
  {
    slug: 'prototyping',
    index: '06',
    title: 'Prototyping',
    tagline: 'Rapid Proof-of-Concept, Hardware Integration & Product Lab',
    description:
      'Product design, proof of concept development, rapid prototyping, hardware integration, and technology experimentation.',
    longDescription:
      'Our Prototyping division turns ambitious technical concepts into working, testable artifacts in weeks rather than months. Combining CAD modeling, additive manufacturing, embedded electronics, and rapid software interfaces, we de-risk innovation early.',
    image: IMAGES.prototyping,
    focusAreas: [
      'Interactive Proof-of-Concept (PoC) Builds',
      '3D Mechanical Design & Rapid Fabrication',
      'Sensor, PCB & Embedded Microcontroller Integration',
      'Product UX Validation & Feasibility Testing',
      'Hardware-to-Cloud Experimental Bridges',
    ],
    deliverables: [
      'Functional physical and digital prototypes ready for stakeholder demos',
      'Technical feasibility reports and production scaling blueprints',
      'Iterative hardware enclosures and embedded firmware testbeds',
    ],
    architectureHighlights: [
      'Fast sprint cycles bridging design and physical engineering',
      'Testable milestones before full-scale manufacturing investment',
      'Direct handoff into MindLyft AI software and robotics teams',
    ],
  },
];

export const PORTFOLIO_CATEGORIES = [
  'All',
  'AI & Machine Learning',
  'Robotics',
  'Drone Technology',
  'Software Solutions',
  'Mobile Applications',
  'Research & Development',
  'Product Prototypes',
] as const;

export const PORTFOLIO_ITEMS: PortfolioItem[] = [
  {
    id: 'emellos-platform',
    category: 'Software Solutions',
    title: 'Emellos Enterprise Operations Suite',
    description:
      'MindLyft AI’s flagship software platform unifying departmental monitoring, sales tracking, and placement assistance workflows.',
    image: IMAGES.softwareApp,
    statusNote: 'Active Product Platform · MindLyft AI',
    isPlaceholder: false,
    departmentSlug: 'software-development',
  },
  {
    id: 'ai-lab-showcase',
    category: 'AI & Machine Learning',
    title: 'Applied Neural & Agentic Workflow Architecture',
    description:
      'Editable Project Placeholder — Reserved for an approved MindLyft AI client deployment showcasing intelligent automation and computer vision.',
    image: IMAGES.aiLab,
    statusNote: 'Editable Showcase Placeholder · Awaiting Approved Case Study',
    isPlaceholder: true,
    departmentSlug: 'ai-lab',
  },
  {
    id: 'robotics-showcase',
    category: 'Robotics',
    title: 'Autonomous Robotics & Sensor Integration Cell',
    description:
      'Editable Project Placeholder — Reserved for verified robotics engineering deliverables, kinematic control demos, and industrial telemetry.',
    image: IMAGES.robotics,
    statusNote: 'Editable Showcase Placeholder · Awaiting Approved Case Study',
    isPlaceholder: true,
    departmentSlug: 'robotics',
  },
  {
    id: 'drone-showcase',
    category: 'Drone Technology',
    title: 'Autonomous Aerial Inspection & Mapping UAV',
    description:
      'Editable Project Placeholder — Reserved for approved aerial intelligence missions, autonomous flight paths, and vision analytics.',
    image: IMAGES.drones,
    statusNote: 'Editable Showcase Placeholder · Awaiting Approved Case Study',
    isPlaceholder: true,
    departmentSlug: 'drones',
  },
  {
    id: 'mobile-showcase',
    category: 'Mobile Applications',
    title: 'Cross-Platform AI Field Companion App',
    description:
      'Editable Project Placeholder — Reserved for approved iOS and Android client applications built by the MindLyft AI mobile team.',
    image: IMAGES.softwareApp,
    statusNote: 'Editable Showcase Placeholder · Awaiting Approved Case Study',
    isPlaceholder: true,
    departmentSlug: 'app-development',
  },
  {
    id: 'rd-prototype-showcase',
    category: 'Product Prototypes',
    title: 'Rapid Hardware-Software Proof of Concept',
    description:
      'Editable Project Placeholder — Reserved for verified R&D prototypes bridging custom CAD hardware, sensors, and cloud dashboards.',
    image: IMAGES.prototyping,
    statusNote: 'Editable Showcase Placeholder · Awaiting Approved Case Study',
    isPlaceholder: true,
    departmentSlug: 'prototyping',
  },
  {
    id: 'rd-research-showcase',
    category: 'Research & Development',
    title: 'Multi-Modal Edge Intelligence Experiment',
    description:
      'Editable Project Placeholder — Reserved for published R&D benchmarks and experimental architecture evaluations.',
    image: IMAGES.aboutCore,
    statusNote: 'Editable Showcase Placeholder · Awaiting Approved Publication',
    isPlaceholder: true,
    departmentSlug: 'ai-lab',
  },
];

export const PRODUCTS: ProductItem[] = [
  {
    slug: 'emellos',
    name: 'EMELLOS',
    category: 'Business Communication & Digital Workflows',
    status: 'Coming Soon',
    shortDescription:
      'A future-ready intelligent platform designed to simplify business communication and digital workflows.',
    longDescription:
      'EMELLOS unifies team coordination, structured workflow routing, departmental visibility, and operational follow-through in a single intelligent workspace built for modern organizations.',
    modules: [
      'Unified Digital Workflow Routing',
      'Company Department Monitor Integration',
      'Sales Tracker & Placement Assistance Modules',
      'AI-Assisted Action Summaries & Alerts',
    ],
    targetUsers: ['Operations Leaders', 'Cross-Functional Teams', 'Growing Enterprises'],
    accentType: 'gradient',
  },
  {
    slug: 'hrms',
    name: 'HRMS',
    category: 'Human Resource Management',
    status: 'Coming Soon',
    shortDescription:
      'A human resource management platform designed to streamline employee management, attendance, and organisational processes.',
    longDescription:
      'Built to bring clarity to people operations, MindLyft HRMS centralizes onboarding, attendance logs, leave approvals, role structures, and performance records in one cohesive interface.',
    modules: [
      'Employee Directory & Role Hierarchy',
      'Attendance & Shift Synchronization',
      'Leave & Approval Workflows',
      'Organisational Compliance Records',
    ],
    targetUsers: ['HR Teams', 'People Operations', 'Department Heads'],
    accentType: 'purple',
  },
  {
    slug: 'crms',
    name: 'CRMS',
    category: 'Customer Relationship Management',
    status: 'Coming Soon',
    shortDescription:
      'A customer relationship management solution to manage customer interactions, leads, and business relationships.',
    longDescription:
      'MindLyft CRMS equips client-facing teams with structured lead tracking, interaction timelines, account health visibility, and follow-up automation so no opportunity slips through.',
    modules: [
      'Lead Capture & Qualification Pipelines',
      'Client Interaction & Communication Logs',
      'Account Lifecycle Tracking',
      'Renewal & Follow-Up Scheduling',
    ],
    targetUsers: ['Account Managers', 'Client Success', 'Business Development'],
    accentType: 'blue',
  },
  {
    slug: 'erp',
    name: 'ERP',
    category: 'Enterprise Resource Planning',
    status: 'Coming Soon',
    shortDescription:
      'An integrated enterprise resource planning platform to connect business operations and improve efficiency.',
    longDescription:
      'Designed as the operational backbone for scaling companies, MindLyft ERP connects procurement, inventory, resource allocation, and financial oversight into a unified real-time ledger.',
    modules: [
      'Operations & Inventory Synchronization',
      'Vendor & Procurement Management',
      'Resource Planning & Cost Tracking',
      'Executive Operational Reporting',
    ],
    targetUsers: ['COOs & Finance Teams', 'Supply & Operations', 'Enterprise Administrators'],
    accentType: 'gradient',
  },
  {
    slug: 'department-monitoring-system',
    name: 'DEPARTMENT MONITORING SYSTEM',
    category: 'Operational Visibility & Telemetry',
    status: 'Coming Soon',
    shortDescription:
      'An intelligent monitoring platform to track departmental activities, performance, and operational progress.',
    longDescription:
      'Gain clear, real-time visibility across engineering, sales, support, and operations. The Department Monitoring System highlights milestone velocity, workload balance, and delivery bottlenecks without micromanagement.',
    modules: [
      'Cross-Department Activity Matrix',
      'Milestone & Deliverable Velocity Tracking',
      'Automated Bottleneck & Escalation Alerts',
      'Leadership Readiness Digests',
    ],
    targetUsers: ['Executive Leadership', 'Project Directors', 'Department Leads'],
    accentType: 'purple',
  },
  {
    slug: 'sales-tracker',
    name: 'SALES TRACKER',
    category: 'Sales Intelligence & Pipeline Analytics',
    status: 'Coming Soon',
    shortDescription:
      'A sales intelligence platform designed to monitor leads, sales activities, performance, and business growth.',
    longDescription:
      'Built for revenue clarity, MindLyft Sales Tracker turns daily outreach, stage conversions, and deal progression into clean visual forecasts and actionable team insights.',
    modules: [
      'Real-Time Pipeline Stage Analytics',
      'Rep Activity & Conversion Attribution',
      'Target Attainment & Forecast Views',
      'Automated Deal Follow-Up Reminders',
    ],
    targetUsers: ['Sales Directors', 'Revenue Teams', 'Founders'],
    accentType: 'blue',
  },
];

export const SERVICES: ServiceItem[] = [
  {
    id: 'ai-strategy',
    title: 'AI Strategy & Consulting',
    category: 'Strategy & Advisory',
    description:
      'AI readiness audits, use-case discovery, ROI roadmaps and AI governance.',
    capabilities: [
      'Organization-wide AI readiness and data maturity audits',
      'High-ROI use-case prioritization and execution roadmaps',
      'Enterprise AI governance, risk, and security frameworks',
    ],
    benefits: [
      'Align AI investments with measurable operational ROI',
      'Eliminate pilot stall with clear governance guardrails',
    ],
    departmentSlug: 'ai-lab',
  },
  {
    id: 'agentic-ai',
    title: 'Agentic AI & AI Agents',
    category: 'AI & Agents',
    description:
      'Autonomous and multi-agent systems that plan, use tools and act, with human approvals.',
    capabilities: [
      'Multi-agent task planning and tool-use orchestration',
      'Human-in-the-loop checkpoints for high-stakes approvals',
      'Deterministic audit logging across agent workflows',
    ],
    benefits: [
      'Automate complex multi-step operations end to end',
      'Keep leadership firmly in control of critical outcomes',
    ],
    departmentSlug: 'ai-lab',
  },
  {
    id: 'ai-automation-rpa',
    title: 'AI Automation & RPA',
    category: 'AI & Agents',
    description:
      'Workflow automation and robotic process automation that remove repetitive manual work.',
    capabilities: [
      'Intelligent document intake and classification pipelines',
      'Event-driven ERP, CRM, and back-office synchronization',
      'Resilient exception handling with smart escalation alerts',
    ],
    benefits: [
      'Eliminate manual data entry and department handoff delays',
      'Improve turnaround speed and operational accuracy',
    ],
    departmentSlug: 'software-development',
  },
  {
    id: 'ai-chatbots',
    title: 'AI Chatbots & Conversational AI',
    category: 'AI & Agents',
    description:
      'Website, WhatsApp and voice agents for sales, support and appointment booking.',
    capabilities: [
      'Omnichannel web, WhatsApp, and natural voice assistants',
      'Automated lead qualification and live calendar booking',
      'Context-preserving handoff to human support specialists',
    ],
    benefits: [
      'Respond to customer inquiries accurately 24/7',
      'Capture and qualify inbound pipeline automatically',
    ],
    departmentSlug: 'ai-lab',
  },
  {
    id: 'custom-ai',
    title: 'Custom AI Development',
    category: 'LLMs & Custom AI',
    description:
      'Bespoke machine-learning, NLP and computer-vision models built on your data.',
    capabilities: [
      'Custom predictive modeling and anomaly detection systems',
      'Natural language processing and classification pipelines',
      'Real-time computer vision inspection and visual parsing',
    ],
    benefits: [
      'Solve domain challenges off-the-shelf tools miss',
      'Own tailored models trained specifically on your operations',
    ],
    departmentSlug: 'ai-lab',
  },
  {
    id: 'slm-llm',
    title: 'SLM / LLM Solutions',
    category: 'LLMs & Custom AI',
    description:
      'Model selection, fine-tuning and private deployment of small and large language models.',
    capabilities: [
      'Benchmarking and domain fine-tuning of SLMs and LLMs',
      'Private VPC and on-premise inference deployment',
      'Latency, token cost, and accuracy optimization harnesses',
    ],
    benefits: [
      'Retain complete ownership and privacy over proprietary weights',
      'Lower inference costs with task-tuned compact models',
    ],
    departmentSlug: 'ai-lab',
  },
  {
    id: 'rag-enterprise-ai',
    title: 'RAG & Enterprise Knowledge AI',
    category: 'LLMs & Custom AI',
    description:
      'Secure assistants that answer from your documents and systems, with citations.',
    capabilities: [
      'Hybrid vector + keyword retrieval over private repositories',
      'Verifiable source citations and role-based access control',
      'Continuous document indexing from SharePoint, Drive, and databases',
    ],
    benefits: [
      'Give teams instant, verified answers from internal knowledge',
      'Prevent hallucinations with strict document grounding',
    ],
    departmentSlug: 'ai-lab',
  },
  {
    id: 'ai-analytics',
    title: 'AI-Powered Analytics',
    category: 'Data & Engineering',
    description:
      'Dashboards, forecasting and natural-language insights from your business data.',
    capabilities: [
      'Natural-language querying across live SQL and warehouse data',
      'Demand, revenue, and operational bottleneck forecasting',
      'Executive scorecards with automated anomaly narratives',
    ],
    benefits: [
      'Turn scattered spreadsheets into instant decision clarity',
      'Empower non-technical leads to explore live metrics effortlessly',
    ],
    departmentSlug: 'software-development',
  },
  {
    id: 'ai-integration-engineering',
    title: 'AI Integration & Software Engineering',
    category: 'Data & Engineering',
    description:
      'Production-grade APIs, cloud deployment and integration with your CRM, ERP and systems.',
    capabilities: [
      'Scalable REST and event-driven AI microservice APIs',
      'Deep integration into existing CRM, ERP, and HRMS stacks',
      'Observability, rate limiting, and cloud-native CI/CD',
    ],
    benefits: [
      'Embed intelligence seamlessly into tools teams already use',
      'Ship dependable, enterprise-hardened software architecture',
    ],
    departmentSlug: 'software-development',
  },
  {
    id: 'ai-outsourcing-teams',
    title: 'AI Outsourcing & Dedicated Teams',
    category: 'Strategy & Advisory',
    description:
      'Dedicated AI/ML engineers and delivery teams that work in your time zone.',
    capabilities: [
      'Vetted ML engineers, full-stack builders, and QA specialists',
      'Embedded sprint collaboration synchronized to your time zone',
      'Transparent weekly deliverables and direct engineering ownership',
    ],
    benefits: [
      'Scale specialized AI delivery without months of recruiting',
      'Accelerate roadmap velocity with cohesive engineering squads',
    ],
    departmentSlug: 'software-development',
  },
  {
    id: 'website-development',
    title: 'Website Development',
    category: 'Web & Mobile Apps',
    description:
      'Fast, SEO-ready corporate websites, landing pages and e-commerce stores.',
    capabilities: [
      'High-conversion corporate platforms and launch sites',
      'Technical SEO, structured metadata, and sub-second performance',
      'Interactive 3D visuals and integrated AI chat/lead capture',
    ],
    benefits: [
      'Establish authoritative brand trust across desktop and mobile',
      'Convert visitor traffic cleanly with measurable analytics',
    ],
    departmentSlug: 'software-development',
  },
  {
    id: 'app-development',
    title: 'App Development',
    category: 'Web & Mobile Apps',
    description:
      'iOS, Android and cross-platform mobile apps with AI features built in.',
    capabilities: [
      'Native iOS, Android, and cross-platform mobile builds',
      'Voice, vision, and smart recommendation features in-app',
      'Offline-resilient sync with enterprise cloud backends',
    ],
    benefits: [
      'Deliver responsive mobile workflows to customers and field teams',
      'Unify mobile experiences tightly with core platform data',
    ],
    departmentSlug: 'app-development',
  },
];

export const TESTIMONIALS_PLACEHOLDERS = [
  {
    id: 't1',
    quote:
      'Editable Client Review Placeholder — Reserved for an approved testimonial describing a verified MindLyft AI software or AI deployment outcome.',
    name: 'Approved Client Name',
    position: 'Leadership Title',
    company: 'Partner Organisation',
    ratingLabel: 'Verified Rating Pending Approval',
  },
  {
    id: 't2',
    quote:
      'Editable Client Review Placeholder — Reserved for an approved partner statement covering automation, robotics, or R&D collaboration.',
    name: 'Approved Client Name',
    position: 'Operations / Technology Lead',
    company: 'Enterprise Partner',
    ratingLabel: 'Verified Rating Pending Approval',
  },
  {
    id: 't3',
    quote:
      'Editable Client Review Placeholder — Reserved for a verified organisation review once public publishing approval is confirmed.',
    name: 'Approved Client Name',
    position: 'Director / Founder',
    company: 'Client Organisation',
    ratingLabel: 'Verified Rating Pending Approval',
  },
];

export const TEAM_MEMBERS: TeamMember[] = [
  {
    id: 'shubham-jadhav',
    index: '01',
    group: 'Director',
    name: 'Mr. Shubham Jadhav',
    initials: 'SJ',
    role: 'Director · Software Engineer | SGI',
    affiliation: '5 Years Experience · AI & Intelligent Systems',
    location: 'Pune, India',
    photo: '/assets/aistudio/Screenshot_2026-12-03_165549_9aa78c2c.png',
    bio: 'Shubham Jadhav is a Software Engineer with 5 years of experience in AI, Advanced Software Systems, and Intelligent System Designs. He has successfully led and contributed to multiple high-impact projects focused on automation and machine learning, developing scalable solutions that enable intelligent digital transformation.',
    expertise: [
      'Artificial Intelligence',
      'Advanced Software Systems',
      'Intelligent System Design',
      'Automation & ML',
    ],
    focusHighlights: [
      '5 years of engineering leadership across AI, advanced software systems, and intelligent system design.',
      'Led high-impact automation and machine learning projects delivering scalable digital transformation.',
      'Directs MindLyft AI technical roadmap and core engineering delivery alongside Abhishek and Prajwal.',
    ],
    socials: {
      linkedin: 'https://www.linkedin.com/company/mindlyft-ai',
      website: 'https://www.mindlyftai.com',
    },
  },
  {
    id: 'abhishek',
    index: '02',
    group: 'Team Members',
    name: 'Abhishek',
    initials: 'AB',
    role: 'Lead AI & Full-Stack Systems Engineer',
    affiliation: 'Core Engineering · Enterprise AI & Cloud Systems',
    location: 'Pune, India',
    photo: abhishekPhoto,
    bio: 'Leads full-stack architecture, multi-agent workflow orchestration, and scalable cloud APIs—translating complex operational requirements into fast, reliable enterprise software.',
    expertise: [
      'Agentic AI Systems',
      'TypeScript & Node.js',
      'React Architecture',
      'Enterprise APIs',
    ],
    focusHighlights: [
      'Architects intake, approval routing, and workflow state engines across the EMELLOS platform.',
      'Designs low-latency model integration layers and audit-grade cloud telemetry.',
      'Builds unified operational control interfaces for enterprise product deployments.',
    ],
    socials: {
      linkedin: 'https://www.linkedin.com/company/mindlyft-ai',
      github: 'https://github.com',
    },
  },
  {
    id: 'prajwal',
    index: '03',
    group: 'Team Members',
    name: 'Prajwal',
    initials: 'PR',
    role: 'Robotics, Vision & Automation Engineer',
    affiliation: 'Core Engineering · Edge AI & Applied Mechatronics',
    location: 'Pune, India',
    photo: prajwalPhoto,
    bio: 'Specializes in real-time computer vision, embedded edge inference, and industrial automation—connecting physical hardware and sensor telemetry with intelligent control software.',
    expertise: [
      'Computer Vision',
      'Edge AI Inference',
      'Robotics Telemetry',
      'Industrial Automation',
    ],
    focusHighlights: [
      'Engineers low-latency visual inspection models for industrial robotics and automated lines.',
      'Builds sensor-fusion pipelines streaming real-time health diagnostics into cloud dashboards.',
      'Supports end-to-end hardware prototyping and field-deployment reliability testing.',
    ],
    socials: {
      linkedin: 'https://www.linkedin.com/company/mindlyft-ai',
      github: 'https://github.com',
    },
  },
];

export interface PortfolioLeader {
  id: string;
  name: string;
  initials: string;
  role: string;
  credential: string;
  accent: 'purple' | 'blue' | 'gradient';
}

export const PORTFOLIO_LEADERSHIP: PortfolioLeader[] = [
  {
    id: 'srijan-pal-singh',
    name: 'Mr. Srijan Pal Singh',
    initials: 'SP',
    role: 'Chairman',
    credential: 'Former Advisor to the President of India, Dr. A.P.J. Abdul Kalam',
    accent: 'purple',
  },
  {
    id: 'pooja-ahire',
    name: 'Ms. Pooja Ahire',
    initials: 'PA',
    role: 'Founder & Managing Director',
    credential: 'Vice President, Kalam Centre',
    accent: 'gradient',
  },
  {
    id: 'mahesh-shinde',
    name: 'Mr. Mahesh Shinde',
    initials: 'MS',
    role: 'Co-Founder & Director',
    credential: 'Founder, Dnyandeep Academy',
    accent: 'blue',
  },
];

export interface PortfolioServiceOffering {
  number: string;
  title: string;
  description: string;
  iconKey:
    | 'compass'
    | 'bot'
    | 'workflow'
    | 'message'
    | 'brain'
    | 'cpu'
    | 'book'
    | 'chart'
    | 'code'
    | 'users'
    | 'globe'
    | 'smartphone';
}

export const PORTFOLIO_TWELVE_SERVICES: PortfolioServiceOffering[] = [
  {
    number: '01',
    title: 'AI Strategy & Consulting',
    description: 'AI readiness audits, use-case discovery, ROI roadmaps and AI governance.',
    iconKey: 'compass',
  },
  {
    number: '02',
    title: 'Agentic AI & AI Agents',
    description:
      'Autonomous and multi-agent systems that plan, use tools and act, with human approvals.',
    iconKey: 'bot',
  },
  {
    number: '03',
    title: 'AI Automation & RPA',
    description:
      'Workflow automation and robotic process automation that remove repetitive manual work.',
    iconKey: 'workflow',
  },
  {
    number: '04',
    title: 'AI Chatbots & Conversational AI',
    description:
      'Website, WhatsApp and voice agents for sales, support and appointment booking.',
    iconKey: 'message',
  },
  {
    number: '05',
    title: 'Custom AI Development',
    description:
      'Bespoke machine-learning, NLP and computer-vision models built on your data.',
    iconKey: 'brain',
  },
  {
    number: '06',
    title: 'SLM / LLM Solutions',
    description:
      'Model selection, fine-tuning and private deployment of small and large language models.',
    iconKey: 'cpu',
  },
  {
    number: '07',
    title: 'RAG & Enterprise Knowledge AI',
    description:
      'Secure assistants that answer from your documents and systems, with citations.',
    iconKey: 'book',
  },
  {
    number: '08',
    title: 'AI-Powered Analytics',
    description: 'Dashboards, forecasting and natural-language insights from your business data.',
    iconKey: 'chart',
  },
  {
    number: '09',
    title: 'AI Integration & Software Engineering',
    description:
      'Production-grade APIs, cloud deployment and integration with your CRM, ERP and systems.',
    iconKey: 'code',
  },
  {
    number: '10',
    title: 'AI Outsourcing & Dedicated Teams',
    description: 'Dedicated AI/ML engineers and delivery teams that work in your time zone.',
    iconKey: 'users',
  },
  {
    number: '11',
    title: 'Website Development',
    description: 'Fast, SEO-ready corporate websites, landing pages and e-commerce stores.',
    iconKey: 'globe',
  },
  {
    number: '12',
    title: 'App Development',
    description: 'iOS, Android and cross-platform mobile apps with AI features built in.',
    iconKey: 'smartphone',
  },
];

export interface PortfolioRoadmapStep {
  step: string;
  phase: string;
  title: string;
  description: string;
}

export const PORTFOLIO_DELIVERY_ROADMAP: PortfolioRoadmapStep[] = [
  {
    step: 'Step 01',
    phase: 'Discover & Strategize',
    title: 'Consultation',
    description:
      'We analyze your business processes and identify high-impact automation opportunities.',
  },
  {
    step: 'Step 02',
    phase: 'Build & Train',
    title: 'Development',
    description: 'Our team builds and trains your custom AI solution around your real workflows.',
  },
  {
    step: 'Step 03',
    phase: 'Launch & Optimize',
    title: 'Deployment',
    description:
      'We deploy your solution into production and ensure dependable, ongoing operation.',
  },
];

export interface PortfolioPlatformItem {
  number: string;
  name: string;
  category: string;
  summary: string;
  features: string[];
  productSlug?: string;
}

export const PORTFOLIO_NINE_PLATFORMS: PortfolioPlatformItem[] = [
  {
    number: '01',
    name: 'CALIBIUPX',
    category: 'Placement Assessment Software',
    summary: 'Online assessments that measure student skills and readiness for placements.',
    features: [
      'Timed aptitude, technical and coding tests',
      'Question bank and test creation',
      'Automatic evaluation and scoring',
      'Rankings and detailed performance reports',
      'Dashboards for colleges and trainers',
    ],
  },
  {
    number: '02',
    name: 'EMELLOS',
    category: 'Email Campaigning & Newsletter Marketing Software',
    summary:
      'A platform for institutes and companies to design newsletters, send email campaigns to their own subscribers and see exactly what works.',
    features: [
      'Visual newsletter editor with ready-made templates',
      'Live preview',
      'Subscriber lists, CSV import and unsubscribe links',
      'Send immediately or schedule campaigns',
      'Analytics: open rate, click rate, bounces and top-clicked links',
    ],
    productSlug: 'emellos',
  },
  {
    number: '03',
    name: 'AWFICIO',
    category: 'Human Resource Management System (HRMS)',
    summary: 'Handles employee records and day-to-day HR work in one system.',
    features: [
      'Employee profiles and documents',
      'Attendance and leave management',
      'Payroll and payslips',
      'Employee onboarding',
      'Employee self-service portal',
    ],
    productSlug: 'hrms',
  },
  {
    number: '04',
    name: 'AWFISHUB',
    category: 'Unified Enterprise Management & Performance Monitoring',
    summary: 'One workspace to run teams and track company-wide performance.',
    features: [
      'Unified dashboard across departments',
      'Task and project tracking',
      'KPIs and individual and team performance monitoring',
      'Reports and alerts',
      'Role-based access',
    ],
    productSlug: 'department-monitoring-system',
  },
  {
    number: '05',
    name: 'RILLET',
    category: 'AI Accountant',
    summary: 'Automates routine accounting so finance teams save time.',
    features: [
      'Invoice and receipt capture',
      'Automatic categorisation of transactions',
      'Bank reconciliation',
      'Ledgers and financial reports',
      'Reminders and an accounting assistant',
    ],
  },
  {
    number: '06',
    name: 'PLACEMENT ASSISTANCE SOFTWARE',
    category: 'Placement Management',
    summary: 'Manages the whole placement process, from student profile to job offer.',
    features: [
      'Student profiles and resumes',
      'Company and drive management',
      'Applications and shortlisting tracker',
      'Interview scheduling and notifications',
      'Placement statistics and reports',
    ],
  },
  {
    number: '07',
    name: 'AI-POWERED RECRUITMENT PLATFORM',
    category: 'AI Recruitment',
    summary: 'Helps recruiters find and shortlist the right candidates faster with AI.',
    features: [
      'Job posting and application pipeline',
      'AI resume screening and candidate ranking',
      'Interview scheduling',
      'Candidate communication',
      'Hiring analytics',
    ],
  },
  {
    number: '08',
    name: 'MINDLYFT CRM',
    category: 'Customer Relationship Management',
    summary:
      'Captures every lead and follows it up until it becomes an admission, using automation and messaging.',
    features: [
      'Lead capture from Meta Ads, website forms, walk-ins and CSV imports',
      'Smart assignment to the least-loaded counsellor or telecaller',
      'Follow-ups with reminders and a missed follow-ups list',
      'Bulk SMS, email and WhatsApp messaging',
      'Click-to-call through a phone or company IVR',
    ],
    productSlug: 'crms',
  },
  {
    number: '09',
    name: 'MINDLYFT ERP',
    category: 'Enterprise Resource Planning for Institutes',
    summary:
      'Runs the institute after admission: students, fees, courses and attendance in one place.',
    features: [
      'Admissions and student management',
      'Fee collection and GST invoices',
      'Courses and batches',
      'One-tap attendance, flagging students below 75%',
      'Super Admin console for client institutes and packages',
    ],
    productSlug: 'erp',
  },
];

export interface CaseStudyOutcome {
  metric: string;
  label: string;
  detail: string;
}

export interface PortfolioClientItem {
  slug: string;
  index: string;
  name: string;
  sector: string;
  logo: string;
  image: string;
  headline: string;
  shortSummary: string;
  impactMetric: string;
  impactLabel: string;
  timeline: string;
  engagementType: string;
  stack: string[];
  challenge: string;
  architectureSummary: string;
  executionSteps: { step: string; title: string; detail: string }[];
  outcomes: CaseStudyOutcome[];
  clientQuote: {
    quote: string;
    author: string;
    role: string;
  };
}

export const PORTFOLIO_CLIENTS: PortfolioClientItem[] = [
  {
    slug: 'clevrr-ai',
    index: '01',
    name: 'Clevrr AI',
    sector: 'AI & Automation',
    logo: '/assets/clients/clevrr-ai.png',
    image: caseClevrrImg,
    headline: 'Autonomous Multi-Agent Onboarding & Workflow Engine',
    shortSummary:
      'Engineered an audit-grade multi-agent orchestration backbone cutting enterprise onboarding delays by 60%.',
    impactMetric: '-60%',
    impactLabel: 'Onboarding Latency',
    timeline: '8 Weeks · Multi-Agent Core',
    engagementType: 'Agentic AI & RAG Systems',
    stack: ['Multi-Agent Orchestration', 'Private RAG', 'Human-in-the-Loop Guardrails', 'REST Telemetry'],
    challenge:
      'Growing enterprise accounts required multi-step technical onboarding across documentation, permission provisioning, and compliance checks, causing multi-day bottlenecks for engineering leads.',
    architectureSummary:
      'MindLyft AI built a stateful multi-agent router paired with private document indexing and deterministic approval checkpoints so onboarding tasks verify automatically while preserving executive audit logs.',
    executionSteps: [
      {
        step: '01',
        title: 'Workflow & Bottleneck Audit',
        detail: 'Mapped 14 onboarding handoffs and isolated high-latency manual verification gates.',
      },
      {
        step: '02',
        title: 'Agentic Routing & Private RAG',
        detail: 'Deployed citation-backed assistants integrated directly with CRM and ticket queues.',
      },
      {
        step: '03',
        title: 'Deterministic Audit Telemetry',
        detail: 'Added live SLA monitors and one-click human sign-off for regulated workflows.',
      },
    ],
    outcomes: [
      { metric: '-60%', label: 'Onboarding Cycle Time', detail: 'Cut average enterprise activation from days to hours.' },
      { metric: '99.4%', label: 'Traceable Execution', detail: 'Every agent step logged with cited policy references.' },
      { metric: '3.2x', label: 'Team Throughput', detail: 'Solutions architects handle triple the active deployments.' },
    ],
    clientQuote: {
      quote:
        'MindLyft AI helped us architect autonomous workflow orchestration that cut enterprise onboarding latency by sixty percent while preserving audit-grade reliability.',
      author: 'Rohan Kulkarni',
      role: 'Founder & Chief Architect, Clevrr AI',
    },
  },
  {
    slug: 'devionx-technologies',
    index: '02',
    name: 'Devionx Technologies',
    sector: 'Technology Engineering',
    logo: '/assets/clients/devionx-technologies.png',
    image: caseDevionxImg,
    headline: 'Multi-Tenant Cloud Vision & Telemetry Platform',
    shortSummary:
      'Transformed early-stage optical inspection prototypes into a resilient multi-tenant enterprise cloud platform.',
    impactMetric: '99.9%',
    impactLabel: 'Pipeline Uptime',
    timeline: '10 Weeks · Cloud Vision',
    engagementType: 'Custom Computer Vision & Cloud',
    stack: ['Computer Vision', 'Kubernetes Inference', 'WebSocket Telemetry', 'Multi-Tenant APIs'],
    challenge:
      'Field deployments suffered from inconsistent inference latency and fragmented telemetry reporting across customer tenant clusters.',
    architectureSummary:
      'We re-architected the optical processing core into horizontally scalable edge-to-cloud microservices with hardware-accelerated inference queues and unified customer dashboards.',
    executionSteps: [
      {
        step: '01',
        title: 'Model Quantization & Profiling',
        detail: 'Optimized vision detection models for sub-40ms frame turnaround.',
      },
      {
        step: '02',
        title: 'Multi-Tenant Isolation',
        detail: 'Engineered isolated tenant data lakes, role gating, and automated alerts.',
      },
      {
        step: '03',
        title: 'Unified Ops Dashboard',
        detail: 'Built live accuracy heatmaps and automated model drift diagnostics.',
      },
    ],
    outcomes: [
      { metric: '38ms', label: 'Median Frame Latency', detail: 'Real-time visual processing under continuous camera load.' },
      { metric: '99.9%', label: 'Cloud SLA Uptime', detail: 'Zero unplanned tenant downtime post-rollout.' },
      { metric: '4x', label: 'Faster Tenant Setup', detail: 'Automated provisioning for new hardware deployments.' },
    ],
    clientQuote: {
      quote:
        'Partnering with the MindLyft engineering team elevated our computer vision pipeline from an early prototype into a resilient multi-tenant cloud platform.',
      author: 'Ananya Deshmukh',
      role: 'VP of Engineering, Devionx Technologies',
    },
  },
  {
    slug: 'colega-a',
    index: '03',
    name: 'Colega A',
    sector: 'Enterprise Solutions',
    logo: '/assets/clients/colega-a.png',
    image: caseEnterpriseImg,
    headline: 'Unified Enterprise Knowledge & Internal Operations Copilot',
    shortSummary:
      'Connected scattered SOP manuals, HR policies, and ERP records behind a single citation-verified AI assistant.',
    impactMetric: '74%',
    impactLabel: 'Faster Ticket Resolution',
    timeline: '6 Weeks · Enterprise RAG',
    engagementType: 'Enterprise Knowledge AI',
    stack: ['Hybrid Vector Search', 'Role-Scoped Access', 'SSO Integration', 'Citation Verification'],
    challenge:
      'Cross-functional teams lost hours daily searching disconnected folders, email threads, and internal wikis for verified operational procedures.',
    architectureSummary:
      'Deployed a zero-trust Retrieval-Augmented Generation workspace syncing live organizational drives with strict permission inheritance and inline source citations.',
    executionSteps: [
      {
        step: '01',
        title: 'Repository Indexing & ACL Sync',
        detail: 'Connected SharePoint, Drive, and ERP knowledge bases while honoring existing user permissions.',
      },
      {
        step: '02',
        title: 'Citation-First Retrieval Layer',
        detail: 'Enforced exact document-paragraph citations on every generated operational response.',
      },
      {
        step: '03',
        title: 'Workspace Rollout & Analytics',
        detail: 'Launched across departments with query satisfaction telemetry.',
      },
    ],
    outcomes: [
      { metric: '74%', label: 'Faster Answers', detail: 'Internal operational queries resolved in under 8 seconds.' },
      { metric: '100%', label: 'Cited Responses', detail: 'Zero unverified policy answers via strict grounding rules.' },
      { metric: '12+ hrs', label: 'Saved Weekly / Manager', detail: 'Returned to strategic team execution.' },
    ],
    clientQuote: {
      quote:
        'Our department leads went from digging through folders for twenty minutes to receiving instant, source-cited answers they can audit immediately.',
      author: 'Enterprise Operations Lead',
      role: 'Colega A',
    },
  },
  {
    slug: 'stelloworks',
    index: '04',
    name: 'Stelloworks',
    sector: 'Digital Systems',
    logo: '/assets/clients/stelloworks.png',
    image: caseRadarImg,
    headline: 'Domain-Tuned Assistant & Distributed Team Knowledge Core',
    shortSummary:
      'Delivered a tailored internal intelligence hub synchronizing distributed engineering and operations teams.',
    impactMetric: '2.8x',
    impactLabel: 'Cross-Team Velocity',
    timeline: '7 Weeks · Knowledge Core',
    engagementType: 'Custom AI & Workflow Sync',
    stack: ['Domain Fine-Tuning', 'Workspace Connectors', 'Automated Summaries', 'Audit Logging'],
    challenge:
      'Distributed engineering squads struggled with handoff gaps between client specifications, sprint decisions, and QA documentation.',
    architectureSummary:
      'Built an always-current project intelligence layer combining domain-adapted compact LLMs with real-time decision summaries and automated blocker alerts.',
    executionSteps: [
      {
        step: '01',
        title: 'Taxonomy & Signal Mapping',
        detail: 'Structured project specifications, retrospectives, and client feedback streams.',
      },
      {
        step: '02',
        title: 'Compact SLM Optimization',
        detail: 'Fine-tuned low-latency domain adapters tailored to Stelloworks terminology.',
      },
      {
        step: '03',
        title: 'Daily Briefing Pipelines',
        detail: 'Automated concise morning status digests across distributed squads.',
      },
    ],
    outcomes: [
      { metric: '2.8x', label: 'Delivery Cadence', detail: 'Faster specification-to-production handoff velocity.' },
      { metric: '-48%', label: 'Status Meetings', detail: 'Replaced manual sync calls with live operational digests.' },
      { metric: '98%', label: 'Daily Team Adoption', detail: 'Used continuously across engineering and product groups.' },
    ],
    clientQuote: {
      quote:
        'MindLyft AI bridged strategy and execution effortlessly, delivering a domain-tuned knowledge assistant that our distributed teams rely on every single hour.',
      author: 'Meera Nair',
      role: 'Managing Director, Stelloworks',
    },
  },
  {
    slug: 'ez',
    index: '05',
    name: 'EZ',
    sector: 'Software & Commerce',
    logo: '/assets/clients/ez.png',
    image: caseArchImg,
    headline: 'AI-Accelerated Commerce Conversion & Omnichannel Assistant',
    shortSummary:
      'Unified storefront discovery, WhatsApp ordering flows, and automated inventory routing under one AI stack.',
    impactMetric: '+42%',
    impactLabel: 'Lead-to-Order Lift',
    timeline: '5 Weeks · Conversational Commerce',
    engagementType: 'Conversational AI & Commerce',
    stack: ['WhatsApp AI Agent', 'Catalog Vector Matching', 'Live Inventory Sync', 'CRM Pipeline'],
    challenge:
      'High inbound buyer volume led to delayed responses outside business hours and missed cross-sell recommendations on mobile.',
    architectureSummary:
      'Engineered an omnichannel conversational agent connected directly to live catalog inventory and checkout links across web chat and WhatsApp.',
    executionSteps: [
      {
        step: '01',
        title: 'Catalog & Intent Structuring',
        detail: 'Indexed full SKU specifications, pricing tiers, and fulfillment SLAs.',
      },
      {
        step: '02',
        title: '24/7 Conversational Concierge',
        detail: 'Enabled instant natural-language product discovery and guided checkout.',
      },
      {
        step: '03',
        title: 'Human Handoff & Attribution',
        detail: 'Connected qualified B2B buyer threads directly into sales rep queues.',
      },
    ],
    outcomes: [
      { metric: '+42%', label: 'Qualified Conversions', detail: 'Higher checkout completion across mobile buyer journeys.' },
      { metric: '<12s', label: 'First Response Time', detail: 'Instant 24/7 answers across web and WhatsApp.' },
      { metric: '100%', label: 'CRM Synced Leads', detail: 'Every inquiry tracked end-to-end without manual entry.' },
    ],
    clientQuote: {
      quote:
        'Buyers now get instant answers and accurate stock checks at midnight, turning passive inquiries directly into confirmed orders.',
      author: 'Commerce Product Team',
      role: 'EZ',
    },
  },
  {
    slug: 'orna-fine-jewels',
    index: '06',
    name: 'Orna Fine Jewels',
    sector: 'Luxury Jewellery & Retail',
    logo: '/assets/clients/jewellery-client.png',
    image: caseEnterpriseImg,
    headline: 'Bespoke Visual Jewellery Discovery & VIP Concierge Suite',
    shortSummary:
      'Built an intelligent digital showroom, visual piece-matching assistant, and appointment concierge for high-value bespoke jewellery.',
    impactMetric: '+48%',
    impactLabel: 'Private Consultations',
    timeline: '6 Weeks · Luxury Retail AI',
    engagementType: 'Visual Search & Omnichannel CRM',
    stack: ['Visual Similarity Search', 'WhatsApp VIP Concierge', 'Inventory Sync', 'Clienteling CRM'],
    challenge:
      'Discerning bridal and bespoke jewellery buyers wanted instant design guidance and transparent stone availability across showrooms before booking private viewing appointments.',
    architectureSummary:
      'MindLyft AI built a private visual-catalog retrieval assistant paired with bespoke clienteling workflows, matching craftsmanship preferences to live vault inventory and showroom stylists.',
    executionSteps: [
      {
        step: '01',
        title: 'Bespoke Catalog Structuring',
        detail: 'Indexed custom motifs, carat specifications, metalwork finishes, and heritage collections.',
      },
      {
        step: '02',
        title: 'Visual & Concierge Matching',
        detail: 'Enabled instant style curation across web and private WhatsApp client channels.',
      },
      {
        step: '03',
        title: 'VIP Showroom Handoff',
        detail: 'Prepared curated tray previews and buyer preference briefs ahead of every private visit.',
      },
    ],
    outcomes: [
      { metric: '+48%', label: 'Booked Showroom Visits', detail: 'Higher intent conversion from digital discovery to private styling.' },
      { metric: '3x', label: 'Faster Design Shortlisting', detail: 'Clients explore tailored collections in minutes instead of days.' },
      { metric: '99%', label: 'Clienteling Continuity', detail: 'Every inquiry and bespoke milestone synced with showroom advisors.' },
    ],
    clientQuote: {
      quote:
        'MindLyft AI brought modern digital precision to our bespoke jewellery experience while preserving the warmth and exclusivity our clients expect.',
      author: 'Retail & Clienteling Leadership',
      role: 'Orna Fine Jewels',
    },
  },
  {
    slug: 'v-ramp-automation',
    index: '07',
    name: 'V-Ramp Automation',
    sector: 'Industrial Automation',
    logo: '/assets/clients/v-ramp-automation.png',
    image: caseVrampImg,
    headline: 'Edge Sensor Fusion & Robotic Quality Inspection Cell',
    shortSummary:
      'Paired robotic arm kinematics with real-time laser optical inspection and predictive maintenance telemetry.',
    impactMetric: '99.7%',
    impactLabel: 'Defect Detection Rate',
    timeline: '12 Weeks · Robotics & Edge AI',
    engagementType: 'Robotics R&D & Edge Vision',
    stack: ['Sensor Fusion', 'Edge Vision Inference', 'Kinematics Control', 'Industrial Telemetry'],
    challenge:
      'Manual post-assembly quality inspection created throughput bottlenecks and inconsistent micro-defect detection across high-speed production shifts.',
    architectureSummary:
      'MindLyft AI Robotics & Prototyping labs integrated synchronized depth sensors and edge GPU inference directly into the robotic inspection workcell.',
    executionSteps: [
      {
        step: '01',
        title: 'Workcell Sensor Calibration',
        detail: 'Synchronized multi-angle industrial optical sensors with PLC timing loops.',
      },
      {
        step: '02',
        title: 'Edge Anomaly Inference',
        detail: 'Trained real-time defect classification running locally with zero cloud dependency.',
      },
      {
        step: '03',
        title: 'Predictive Floor Console',
        detail: 'Streamed actuator wear trends and shift yield analytics to plant supervisors.',
      },
    ],
    outcomes: [
      { metric: '99.7%', label: 'Inspection Precision', detail: 'Caught micron-level surface anomalies automatically.' },
      { metric: '+35%', label: 'Line Throughput', detail: 'Eliminated manual inspection pause queues.' },
      { metric: '-52%', label: 'Unplanned Downtime', detail: 'Early actuator alerts prevented mid-shift line stops.' },
    ],
    clientQuote: {
      quote:
        'Their sensor fusion and edge inference architecture transformed our inspection robotics line, giving our factory floor real-time predictive intelligence.',
      author: 'Vikramaditya Rao',
      role: 'Head of Mechatronics, V-Ramp Automation',
    },
  },
  {
    slug: 'rovel-drives',
    index: '08',
    name: 'Rovel Drives',
    sector: 'Mobility & Drives',
    logo: '/assets/clients/rovel-drives.png',
    image: caseRovelImg,
    headline: 'Predictive Drivetrain Diagnostics & Fleet Telemetry Twin',
    shortSummary:
      'Built an intelligent digital-twin diagnostics system monitoring torque, thermal load, and motor efficiency.',
    impactMetric: '-44%',
    impactLabel: 'Maintenance Cost',
    timeline: '9 Weeks · Mobility Telemetry',
    engagementType: 'IoT Analytics & Predictive AI',
    stack: ['Time-Series ML', 'Digital Twin Telemetry', 'Thermal Modeling', 'Fleet Alert APIs'],
    challenge:
      'Electric drive assemblies operating across varied industrial loads lacked early warning telemetry for bearing wear and thermal spikes.',
    architectureSummary:
      'Deployed streaming telemetry ingestion and anomaly forecasting models that surface component health scores days before physical wear thresholds.',
    executionSteps: [
      {
        step: '01',
        title: 'Controller Signal Extraction',
        detail: 'Ingested high-frequency RPM, current draw, and thermal profiles safely.',
      },
      {
        step: '02',
        title: 'Predictive Anomaly Models',
        detail: 'Modeled baseline drive signatures to detect subtle vibration and heat drift.',
      },
      {
        step: '03',
        title: 'Service Dispatch Integration',
        detail: 'Routed automated diagnostic briefs straight to field service engineers.',
      },
    ],
    outcomes: [
      { metric: '-44%', label: 'Service Overheads', detail: 'Shifted from reactive repairs to scheduled upkeep.' },
      { metric: '7 Days', label: 'Early Failure Horizon', detail: 'Flagged thermal anomalies well ahead of breakdown.' },
      { metric: '100%', label: 'Fleet Visibility', detail: 'Live operational telemetry across every active drive unit.' },
    ],
    clientQuote: {
      quote:
        'Having real-time thermal and torque intelligence across deployed drive units gave our engineering team predictive clarity we never had before.',
      author: 'Drivetrain Systems Lead',
      role: 'Rovel Drives',
    },
  },
  {
    slug: 'prakior',
    index: '09',
    name: 'Prakior',
    sector: 'Growth & Operations',
    logo: '/assets/clients/prakior.png',
    image: caseCoreImg,
    headline: 'Revenue Pipeline Telemetry & Automated Outreach Stack',
    shortSummary:
      'Unified multi-channel lead capture, automated rep routing, and predictive quarterly revenue forecasting.',
    impactMetric: '+56%',
    impactLabel: 'Pipeline Velocity',
    timeline: '6 Weeks · Revenue Intelligence',
    engagementType: 'CRMS & Sales Intelligence',
    stack: ['Sales Tracker Core', 'Lead Scoring AI', 'Automated Follow-Ups', 'Executive Forecasting'],
    challenge:
      'Rapid business growth left outreach data scattered across spreadsheets, slowing down lead assignment and obscuring stage-by-stage forecast accuracy.',
    architectureSummary:
      'Rolled out MindLyft CRMS and Sales Tracker workflows with automated round-robin lead routing, SLA reminders, and live weighted pipeline projections.',
    executionSteps: [
      {
        step: '01',
        title: 'Pipeline Consolidation',
        detail: 'Migrated fragmented campaign sheets into one structured CRM schema.',
      },
      {
        step: '02',
        title: 'AI Lead Priority Scoring',
        detail: 'Ranked inbound prospects by fit and engagement velocity automatically.',
      },
      {
        step: '03',
        title: 'Live Forecast Telemetry',
        detail: 'Delivered weekly board-ready conversion and rep attainment insights.',
      },
    ],
    outcomes: [
      { metric: '+56%', label: 'Stage Progression Speed', detail: 'Faster movement from first touch to qualified proposal.' },
      { metric: 'Zero', label: 'Dropped Follow-Ups', detail: 'Automated SLA reminders keep every active deal warm.' },
      { metric: '94%', label: 'Forecast Precision', detail: 'Reliable weekly revenue predictability for leadership.' },
    ],
    clientQuote: {
      quote:
        'Our revenue and operations teams finally share one live source of truth—no more Monday morning spreadsheet chasing.',
      author: 'Operations & Growth Team',
      role: 'Prakior',
    },
  },
  {
    slug: 'derma-space-clinic',
    index: '10',
    name: 'Derma Space Skin & Hair Clinic',
    sector: 'Healthcare & Clinics',
    logo: '/assets/clients/derma-space-clinic.png',
    image: caseDermaImg,
    headline: 'Intelligent Patient Intake, Scheduling & Care Assistant',
    shortSummary:
      'Streamlined patient consultations, WhatsApp appointment reminders, and clinical follow-up workflows.',
    impactMetric: '-65%',
    impactLabel: 'No-Show Rate Drop',
    timeline: '5 Weeks · Healthcare Automation',
    engagementType: 'Healthcare AI & Scheduling',
    stack: ['Smart Intake AI', 'WhatsApp Booking', 'Patient Timeline', 'Privacy-First Storage'],
    challenge:
      'High daily appointment volume meant front-desk coordinators spent hours manually confirming bookings, answering routine pre-care questions, and chasing follow-ups.',
    architectureSummary:
      'Built a warm, responsive patient coordination assistant handling automated appointment triage, pre-visit care instructions, and post-treatment check-ins.',
    executionSteps: [
      {
        step: '01',
        title: 'Patient Journey Mapping',
        detail: 'Standardized pre-consultation intake across dermatology and trichology tracks.',
      },
      {
        step: '02',
        title: 'Automated Appointment Sync',
        detail: 'Enabled instant booking confirmations, rescheduling, and smart reminder cadences.',
      },
      {
        step: '03',
        title: 'Doctor Briefing Cards',
        detail: 'Prepared concise patient history summaries ahead of every clinic slot.',
      },
    ],
    outcomes: [
      { metric: '-65%', label: 'Appointment No-Shows', detail: 'Smart WhatsApp confirmations kept calendars full.' },
      { metric: '4x', label: 'Faster Front-Desk Triage', detail: 'Routine scheduling questions handled automatically.' },
      { metric: '99%', label: 'Patient Satisfaction', detail: 'Seamless, personal communication before and after visits.' },
    ],
    clientQuote: {
      quote:
        'With MindLyft AI powering our intelligent intake and scheduling workflow, patient coordination became faster, clearer, and remarkably personal.',
      author: 'Dr. Kavya Sharma',
      role: 'Clinical Director, Derma Space Clinic',
    },
  },
];

export const MINDLYFT_OFFICIAL_CONTACT = {
  phone: '+91 99703 44421',
  phoneHref: 'tel:+919970344421',
  email: 'solutions@mindlyftai.com',
  emailHref: 'mailto:solutions@mindlyftai.com',
  website: 'www.mindlyftai.com',
  websiteHref: 'https://www.mindlyftai.com',
  branches: 'Shivajinagar – Lucknow – Delhi',
  headOffice:
    '2nd Floor, ABC Tiara, opposite Akurdi Railway Station Road, Pradhikaran, Nigdi, Pimpri-Chinchwad, Maharashtra 411044',
  tagline: 'Think Future. Think Intelligence. Think MindLyft AI.',
  pdfPath: '/assets/aistudio/MindLyftAI_Business_Automation_IT_Solutions_Print_CMYK_3mmBleed_fb9592ad.pdf',
} as const;

export interface PortfolioImpactMetric {
  value: string;
  label: string;
  sublabel: string;
}

export const PORTFOLIO_IMPACT_METRICS: PortfolioImpactMetric[] = [
  {
    value: '100+',
    label: 'Industries Served',
    sublabel: 'Enterprise, academia & public sector reach',
  },
  {
    value: '50+',
    label: 'AI Solutions Delivered',
    sublabel: 'Production ML, RAG & automation systems',
  },
  {
    value: '80+',
    label: 'Global Clients',
    sublabel: 'Organisations scaling with MindLyft AI',
  },
];

export interface PortfolioCoreValue {
  number: string;
  title: string;
  description: string;
}

export const PORTFOLIO_CORE_VALUES: PortfolioCoreValue[] = [
  {
    number: '01',
    title: 'Build to Deploy',
    description: "Every model, product, and cohort capstone is built to run in real environments—not remain theory.",
  },
  {
    number: '02',
    title: 'Radical Clarity',
    description:
      'Transparent roadmaps, verified deliverables, and practical intelligence free of inflated claims.',
  },
  {
    number: '03',
    title: 'Human-First AI',
    description:
      'Autonomous systems engineered to elevate human judgment across classrooms, clinics, and enterprises.',
  },
  {
    number: '04',
    title: 'Measurable Impact',
    description:
      'Production-ready portfolios for builders and quantifiable operational ROI for enterprise partners.',
  },
];

export type CompanyPillarId = 'education' | 'innovation' | 'industry';

export interface CompanyPillar {
  id: CompanyPillarId;
  number: string;
  title: string;
  subtitle: string;
  headline: string;
  summary: string;
  highlights: string[];
  workflowTitle: string;
  workflowSteps: {
    step: string;
    title: string;
    detail: string;
  }[];
  outcomeMetric: string;
}

export const PORTFOLIO_COMPANY_PILLARS: CompanyPillar[] = [
  {
    id: 'education',
    number: '02',
    title: 'Education',
    subtitle: 'Akurdi Campus · C3iHub IIT Kanpur',
    headline: 'Industry-Ready AI & Cybersecurity Mastery',
    summary:
      'Live classroom & hybrid cohorts at our Akurdi, Pune Learning & Innovation Centre covering Generative AI, Agentic Systems, ML, Data Analytics, and AI Security.',
    highlights: [
      'Joint MindLyft AI × C3iHub IIT Kanpur certification tracks taught by working practitioners',
      'Project-first curriculum powered by real datasets, LangGraph agents & live vector memory',
      'Jumbo Pass multi-cohort access & structured hiring partner placement enablement',
    ],
    workflowTitle: 'Education Pipeline',
    workflowSteps: [
      {
        step: '01',
        title: 'Diagnostic & Track Alignment',
        detail: 'Match learners into foundational AI, applied engineering, or C3iHub IIT Kanpur security cohorts.',
      },
      {
        step: '02',
        title: 'Live Lab Engineering',
        detail: 'Code Agentic AI, RAG pipelines, Python automation, and cyber defense with PhD mentors.',
      },
      {
        step: '03',
        title: 'Production Capstones',
        detail: 'Ship portfolio builds modeled directly on MindLyft enterprise architectures.',
      },
      {
        step: '04',
        title: 'Certification & Placement',
        detail: 'Graduate with verified deployments, IIT Kanpur joint credentials, and career readiness.',
      },
    ],
    outcomeMetric: 'C3iHub IIT Kanpur · Akurdi & Hybrid',
  },
  {
    id: 'innovation',
    number: '01',
    title: 'Innovation',
    subtitle: 'Proprietary AI Suite · R&D Labs',
    headline: 'Inventing Next-Gen Platforms & Autonomous Systems',
    summary:
      'Our internal R&D hub turns deep technical research into proprietary SaaS platforms, multi-agent engines, robotics telemetry, and autonomous UAV perception.',
    highlights: [
      'Nine proprietary platforms including EMELLOS, CALIBIUPX, AWFICIO, AWFISHUB & RILLET',
      'Multidisciplinary experimentation across AI Lab, Robotics, Drones & Rapid Prototyping',
      'Real R&D breakthroughs cycle straight back into MindLyft curriculum & client systems',
    ],
    workflowTitle: 'Innovation Pipeline',
    workflowSteps: [
      {
        step: '01',
        title: 'Hypothesis & Opportunity',
        detail: 'Target high-friction bottlenecks across enterprise ops, finance, education, and autonomy.',
      },
      {
        step: '02',
        title: 'Agentic System Design',
        detail: 'Combine private SLMs/LLMs, multi-agent orchestration, and edge vision modules.',
      },
      {
        step: '03',
        title: 'Rapid Lab Validation',
        detail: 'Stress-test software & hardware proof-of-concepts before full platform rollout.',
      },
      {
        step: '04',
        title: 'Platform Scale & Sync',
        detail: 'Ship flagship products (EMELLOS, RILLET, ERP) and feed insights into live training.',
      },
    ],
    outcomeMetric: '9 Proprietary Platforms · 6 R&D Labs',
  },
  {
    id: 'industry',
    number: '03',
    title: 'Industry Solutions',
    subtitle: 'Enterprise AI · Custom Engineering',
    headline: 'Intelligent Automation Built Around Measurable ROI',
    summary:
      'End-to-end artificial intelligence consulting, private RAG assistants, autonomous workflow orchestration, and custom software built for global enterprises.',
    highlights: [
      'AI readiness audits, domain governance roadmaps & ROI-driven deployment strategies',
      'Private enterprise RAG, WhatsApp/voice agents, RPA & predictive analytics dashboards',
      'Seamless CRM/ERP API integration backed by dedicated AI & full-stack engineering teams',
    ],
    workflowTitle: 'Industry Pipeline',
    workflowSteps: [
      {
        step: '01',
        title: 'AI Readiness Audit',
        detail: 'Map legacy bottlenecks, private data readiness, and automation ROI benchmarks.',
      },
      {
        step: '02',
        title: 'Custom Model & Agent Build',
        detail: 'Train private LLMs, RAG pipelines, and tool-using agents around real workflows.',
      },
      {
        step: '03',
        title: 'Enterprise Integration',
        detail: 'Connect production APIs securely into CRM, ERP, cloud stack & human approvals.',
      },
      {
        step: '04',
        title: 'Live Telemetry & Scale',
        detail: 'Monitor latency, accuracy, and business outcomes continuously post-launch.',
      },
    ],
    outcomeMetric: '50+ AI Deployments · 80+ Global Clients',
  },
];

export const PORTFOLIO_PARTNER_INSTITUTIONS = [
  { name: 'C3iHub, IIT Kanpur', scope: 'Joint AI & Cybersecurity Certification Partner' },
  { name: 'ISRO', scope: 'National Space & Research Ecosystem Acknowledgement' },
  { name: 'Ministry of Culture, Govt. of India', scope: 'National Institutional Collaboration' },
  { name: 'CDAC', scope: 'Advanced Computing & Technology Synergy' },
  { name: 'U.S. Space & Rocket Center', scope: 'Global STEM & Space Innovation Exposure' },
  { name: 'Advantage India Mission', scope: 'Youth & Grassroots Innovation Initiative' },
  { name: 'Government of Haryana', scope: 'Public Sector Capability Collaboration' },
];

export interface AboutTeamPerson {
  id: string;
  name: string;
  initials: string;
  role: string;
  affiliation: string;
  bio: string;
  image: string;
  accent: 'purple' | 'blue' | 'gradient';
}

export const PORTFOLIO_HONORARY_CHAIRMAN: AboutTeamPerson = {
  id: 'srijan-pal-singh',
  name: 'Mr. Srijan Pal Singh',
  initials: 'SP',
  role: 'Honorary Chairman',
  affiliation: 'Former Advisor to President Dr. A.P.J. Abdul Kalam · IIM Ahmedabad Gold Medalist',
  bio: 'Scientist, author, public speaker, and education innovator. Founder & CEO of the Dr. A.P.J. Abdul Kalam Centre and co-author of bestselling books advancing innovation, education, and national development.',
  image: srijanPhoto,
  accent: 'purple',
};

export const PORTFOLIO_FOUNDER_MESSAGE = {
  name: 'Ms. Pooja Ahire',
  role: 'Founder & Managing Director',
  affiliation: 'Vice President, Kalam Centre',
  image: poojaPhoto,
  paragraphs: [
    'In an era where intelligence defines innovation, we envisioned a platform that empowers every individual and organisation to embrace the future with confidence.',
    'AI is not just a technology; it is a transformative force that can elevate human potential—when people can genuinely build with it.',
    'Together, we are building a future where practical intelligence meets purposeful innovation.',
  ],
};

export const PORTFOLIO_EXECUTIVE_LEADERS: AboutTeamPerson[] = [
  {
    id: 'pooja-ahire',
    name: 'Ms. Pooja Ahire',
    initials: 'PA',
    role: 'Founder & Managing Director',
    affiliation: 'Vice President at Kalam Centre',
    bio: 'Leads MindLyft AI with a mission to make Artificial Intelligence practical and accessible. Combines strategic leadership with curiosity-driven education and youth empowerment initiatives at the Kalam Centre.',
    image: poojaPhoto,
    accent: 'gradient',
  },
  {
    id: 'mahesh-shinde',
    name: 'Mr. Mahesh Shinde',
    initials: 'MS',
    role: 'Co-Founder & Director',
    affiliation: 'Founder & Director, Dnyandeep Academy',
    bio: 'Educator, mentor, and author of 12+ reference books with degrees in Agriculture, Economics, and Law from SPPU, Pune—driving institutional excellence and educational scale.',
    image: maheshPhoto,
    accent: 'blue',
  },
];

export const PORTFOLIO_ADVISORY_BOARD: AboutTeamPerson[] = [
  {
    id: 'ashish-pandey',
    name: 'Dr. Ashish Pandey',
    initials: 'AP',
    role: 'Advisor',
    affiliation: 'Professor, SJMSOM IIT Bombay · Visiting Professor, IIM Ahmedabad',
    bio: 'Specializes in Organization Development, HRM, and Leadership. Has led 100+ consulting and leadership initiatives over 18 years with 50+ global peer-reviewed research publications.',
    image: ashishPhoto,
    accent: 'purple',
  },
  {
    id: 'tushar-kute',
    name: 'Dr. Tushar Kute',
    initials: 'TK',
    role: 'Advisor',
    affiliation: 'Senior Data Scientist · AI, ML & IoT Research',
    bio: 'Senior Data Scientist and AI Trainer bringing 20+ years of expertise across Artificial Intelligence, Machine Learning, Data Science, and IoT systems for industry and large-scale technical cohorts.',
    image: tusharPhoto,
    accent: 'blue',
  },
  {
    id: 'lucian-ngeze',
    name: 'Dr. Lucian Ngeze',
    initials: 'LN',
    role: 'Advisor',
    affiliation: 'Ph.D. Educational Technology, IIT Bombay · University of Dodoma',
    bio: 'Lecturer and researcher in Educational Technology from IIT Bombay, specializing in scalable digital learning architecture, online pedagogy, and faculty professional development.',
    image: lucianPhoto,
    accent: 'gradient',
  },
];



