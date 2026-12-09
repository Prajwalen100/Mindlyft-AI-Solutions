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
import abhishekPhoto from '../assets/images/people/abhishek_mane.png';
import prajwalPhoto from '../assets/images/people/prajwal_gulhane.png';

import aboutCoreImg from '../assets/images/about_ai_core_1795861591658.jpg';
import aiLabImg from '../assets/images/dept_ai_lab_1795861592932.jpg';
import roboticsImg from '../assets/images/dept_robotics_1795861593103.jpg';
import dronesImg from '../assets/images/dept_drones_1795861593749.jpg';
import appDevImg from '../assets/images/dept_app_dev_1796290020392.jpg';
import softwareAppImg from '../assets/images/dept_software_app_1795861593767.jpg';
import prototypingImg from '../assets/images/dept_prototyping_1795861594301.jpg';
import vrSpatialImg from '../assets/images/rnd_vr_spatial_lab_1796466818848.jpg';
import rndPartnershipImg from '../assets/images/rnd_partnership_lab_1796466818853.jpg';
import caseClevrrImg from '../assets/images/case_clevrr_ai_1796293390092.jpg';
import caseDevionxImg from '../assets/images/devionx_sdlc_automation_1796468466256.jpg';
import caseVrampImg from '../assets/images/vramp_support_ecosystem_1796468465313.jpg';
import caseRovelImg from '../assets/images/case_rovel_drives_1796293391114.jpg';
import caseDermaImg from '../assets/images/dermaspace_voice_scheduling_1796468467168.jpg';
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
  vrSpatial: vrSpatialImg,
  rndPartnership: rndPartnershipImg,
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
  {
    slug: 'vr-spatial-computing',
    index: '07',
    title: 'VR & Spatial Computing',
    tagline: 'Immersive Simulation, Digital Twins & Spatial Interfaces',
    description:
      'Virtual reality environments, 3D digital twins, spatial training simulations, and interactive XR engineering.',
    longDescription:
      'Our VR & Spatial Computing division designs immersive 3D simulation labs, real-time factory digital twins, and interactive training environments. By connecting spatial rendering with live AI telemetry and sensor feeds, teams visualize, stress-test, and train inside realistic virtual environments before real-world rollout.',
    image: IMAGES.vrSpatial,
    focusAreas: [
      'Industrial VR Training & Safety Simulators',
      'Real-Time 3D Digital Twins & CAD Visualization',
      'Multi-User Spatial Collaboration Rooms',
      'AI-Guided Virtual Assistants in XR',
      'Hardware-Synced Motion & Haptic Integration',
    ],
    deliverables: [
      'High-framerate standalone & PC-VR training applications',
      'Live telemetry-linked digital twin visualization dashboards',
      'Interactive 3D product & architectural walkthrough suites',
    ],
    architectureHighlights: [
      'Low-latency 90fps spatial rendering pipelines',
      'Bi-directional WebSocket sync with physical IoT & robotics sensors',
      'Cross-device deployment across enterprise XR headsets & desktop views',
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
    slug: 'calibupx',
    name: 'CALIBUPX',
    category: 'Placement Assessment Software',
    status: 'Coming Soon',
    shortDescription:
      'Online assessments that measure student skills and readiness for placements.',
    longDescription:
      'CALIBUPX helps colleges and trainers create timed aptitude, technical, and coding assessments, evaluate results, and review placement readiness.',
    modules: [
      'Timed aptitude, technical, and coding tests',
      'Question bank and test creation',
      'Automatic evaluation and scoring',
      'Rankings and detailed performance reports',
      'Dashboards for colleges and trainers',
    ],
    targetUsers: ['Colleges', 'Trainers', 'Placement Teams'],
    accentType: 'gradient',
  },
  {
    slug: 'emellos',
    name: 'EMELLOS',
    category: 'Email Campaign & Newsletter Marketing',
    status: 'Coming Soon',
    shortDescription:
      'Create newsletters, manage subscriber lists, send email campaigns, and see what resonates with readers.',
    longDescription:
      'EMELLOS helps institutes and companies design newsletters with ready-made templates, preview campaigns, manage subscribers, schedule delivery, and review email performance.',
    modules: [
      'Visual Newsletter Editor & Templates',
      'Live Campaign Preview',
      'Subscriber Lists, CSV Import & Unsubscribe Links',
      'Immediate or Scheduled Campaign Delivery',
      'Open, Click, Bounce & Top-Link Analytics',
    ],
    targetUsers: ['Institutes', 'Marketing Teams', 'Newsletter Publishers'],
    accentType: 'gradient',
  },
  {
    slug: 'hrms',
    name: 'AWFICIO',
    category: 'Human Resource Management System (HRMS)',
    status: 'Coming Soon',
    shortDescription:
      'Handle employee records and day-to-day HR work in one system.',
    longDescription:
      'AWFICIO brings employee profiles and documents, attendance and leave, payroll, onboarding, and employee self-service into one HR system.',
    modules: [
      'Employee profiles and documents',
      'Attendance and leave management',
      'Payroll and payslips',
      'Employee onboarding',
      'Employee self-service portal',
    ],
    targetUsers: ['HR Teams', 'Employees', 'People Operations'],
    accentType: 'purple',
  },
  {
    slug: 'department-monitoring-system',
    name: 'AWFISHUB',
    category: 'Unified Enterprise Management & Performance Monitoring',
    status: 'Coming Soon',
    shortDescription:
      'One workspace to run teams and track company-wide performance.',
    longDescription:
      'AWFISHUB brings department dashboards, task and project tracking, performance KPIs, reports, alerts, and role-based access into one workspace.',
    modules: [
      'Unified dashboard across departments',
      'Task and project tracking',
      'KPIs and individual and team performance monitoring',
      'Reports and alerts',
      'Role-based access',
    ],
    targetUsers: ['Company Leaders', 'Department Managers', 'Teams'],
    accentType: 'purple',
  },
  {
    slug: 'rillet',
    name: 'Mindlyft Finance',
    category: 'AI Accountant',
    status: 'Coming Soon',
    shortDescription:
      'Automate routine accounting so finance teams can save time.',
    longDescription:
      'Mindlyft Finance helps teams capture invoices and receipts, categorize transactions, reconcile bank activity, and organize financial reporting.',
    modules: [
      'Invoice and receipt capture',
      'Automatic categorisation of transactions',
      'Bank reconciliation',
      'Ledgers and financial reports',
      'Reminders and an accounting assistant',
    ],
    targetUsers: ['Accounting Teams', 'Finance Professionals', 'Small Businesses'],
    accentType: 'gradient',
  },
  {
    slug: 'placement-assistance-software',
    name: 'PLACEMENT ASSISTANCE SOFTWARE',
    category: 'Placement Management',
    status: 'Coming Soon',
    shortDescription:
      'Manage the placement process from student profiles through job offers.',
    longDescription:
      'Placement Assistance Software helps coordinators manage student profiles, company drives, applications, interviews, and placement reporting.',
    modules: [
      'Student profiles and resumes',
      'Company and drive management',
      'Applications and shortlisting tracker',
      'Interview scheduling and notifications',
      'Placement statistics and reports',
    ],
    targetUsers: ['College Placement Cells', 'Students', 'Placement Coordinators'],
    accentType: 'blue',
  },
  {
    slug: 'ai-powered-recruitment-platform',
    name: 'AI-POWERED RECRUITMENT PLATFORM',
    category: 'AI Recruitment',
    status: 'Coming Soon',
    shortDescription:
      'Help recruiters find and shortlist the right candidates faster with AI.',
    longDescription:
      'The AI-Powered Recruitment Platform brings job postings, applications, candidate review, interview scheduling, communication, and hiring analytics together.',
    modules: [
      'Job posting and application pipeline',
      'AI resume screening and candidate ranking',
      'Interview scheduling',
      'Candidate communication',
      'Hiring analytics',
    ],
    targetUsers: ['Recruiters', 'Hiring Teams', 'Talent Acquisition Teams'],
    accentType: 'purple',
  },
  {
    slug: 'crms',
    name: 'CRM',
    category: 'Education CRM & Admissions Management',
    status: 'Coming Soon',
    shortDescription:
      'Manage prospective student enquiries from capture through counsellor follow-up and admission.',
    longDescription:
      'MindLyft CRM helps education institutes capture leads from Meta Ads, website forms, walk-ins, and CSV imports; assign them to the least-loaded counsellor or telecaller; and manage follow-ups, messaging, and calls.',
    modules: [
      'Lead Capture from Meta Ads, Forms, Walk-Ins & CSV Imports',
      'Smart Assignment to Counsellors & Telecallers',
      'Follow-Up Reminders & Missed Follow-Ups List',
      'Bulk SMS, Email & WhatsApp Messaging',
      'Click-to-Call via Phone or Company IVR',
    ],
    targetUsers: ['Education Institutes', 'Admissions Counsellors', 'Telecallers'],
    accentType: 'blue',
  },
  {
    slug: 'erp',
    name: 'ERP',
    category: 'Education ERP & Institute Management',
    status: 'Coming Soon',
    shortDescription:
      'Run post-admission student, fee, course, batch, and attendance workflows in one institute ERP.',
    longDescription:
      'MindLyft ERP helps education institutes manage admissions and student records, fee collection and GST invoices, courses and batches, one-tap attendance, and client institutes through a Super Admin console.',
    modules: [
      'Admissions & Student Management',
      'Fee Collection & GST Invoices',
      'Courses & Batches',
      'One-Tap Attendance & Below-75% Student Flags',
      'Super Admin for Client Institutes & Packages',
    ],
    targetUsers: ['Education Institutes', 'Institute Administrators', 'Academic & Finance Teams'],
    accentType: 'gradient',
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
    bio: 'Software Engineer with 5 years of experience building AI, automation, and scalable intelligent systems.',
    expertise: [
      'Artificial Intelligence',
      'Advanced Software Systems',
      'Intelligent System Design',
      'Automation & ML',
    ],
    focusHighlights: [
      'Leads AI and intelligent-system engineering, including automation and machine learning.',
      "Guides MindLyft AI's technical roadmap and engineering delivery.",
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
    name: 'Abhishek Mane',
    initials: 'AB',
    role: 'Lead AI & Full-Stack Systems Engineer',
    affiliation: 'Core Engineering · Enterprise AI & Cloud Systems',
    location: 'Pune, India',
    photo: abhishekPhoto,
    bio: 'Builds enterprise AI workflows and scalable cloud systems.',
    expertise: [
      'Agentic AI Systems',
      'TypeScript & Node.js',
      'Enterprise APIs',
    ],
    focusHighlights: [
      'Designs EMELLOS workflow and approval systems.',
      'Integrates AI and cloud tools for business teams.',
      'Builds secure REST APIs and backend services.',
      'Automates deployments with CI/CD pipelines.',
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
    name: 'Prajwal Gulhane',
    initials: 'PG',
    role: 'Robotics, Vision & Automation Engineer',
    affiliation: 'Core Engineering · Edge AI & Applied Mechatronics',
    location: 'Pune, India',
    photo: prajwalPhoto,
    bio: 'Builds computer-vision and edge-AI systems for robotics.',
    expertise: [
      'Computer Vision',
      'Edge AI & Robotics',
      'Industrial Automation',
    ],
    focusHighlights: [
      'Develops vision systems for robotics and inspections.',
      'Builds sensor-fusion tools and field prototypes.',
      'Trains and optimizes models for edge devices.',
      'Tests and deploys AI systems in real environments.',
    ],
    socials: {
      linkedin: 'https://www.linkedin.com/in/prajwalgulhane/',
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
    name: 'CALIBUPX',
    category: 'Placement Assessment Software',
    summary: 'Online assessments that measure student skills and readiness for placements.',
    features: [
      'Timed aptitude, technical and coding tests',
      'Question bank and test creation',
      'Automatic evaluation and scoring',
      'Rankings and detailed performance reports',
      'Dashboards for colleges and trainers',
    ],
    productSlug: 'calibupx',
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
    name: 'Mindlyft Finance',
    category: 'AI Accountant',
    summary: 'Automates routine accounting so finance teams save time.',
    features: [
      'Invoice and receipt capture',
      'Automatic categorisation of transactions',
      'Bank reconciliation',
      'Ledgers and financial reports',
      'Reminders and an accounting assistant',
    ],
    productSlug: 'rillet',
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
    productSlug: 'placement-assistance-software',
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
    productSlug: 'ai-powered-recruitment-platform',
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

export interface CaseStudySolutionFeature {
  title: string;
  detail: string;
}

export interface CaseStudyBeforeAfter {
  metric: string;
  before: string;
  after: string;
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
  challengePoints: string[];
  architectureSummary: string;
  solutionFeatures: CaseStudySolutionFeature[];
  beforeAfter: CaseStudyBeforeAfter[];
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
    headline: 'Autonomous Multi-Agent Enterprise Onboarding & Ops Copilot',
    shortSummary:
      'Replaced manual enterprise onboarding checklists and scattered knowledge lookups with a stateful multi-agent workflow engine.',
    impactMetric: '-60%',
    impactLabel: 'Onboarding Latency',
    timeline: '8 Weeks · Multi-Agent Core',
    engagementType: 'Agentic AI & Knowledge Automation',
    stack: ['Multi-Agent Router', 'Private RAG', 'CRM Webhooks', 'Audit Telemetry'],
    challenge:
      'Scaling enterprise customer onboarding required solutions teams to manually reconcile compliance policies, provision permissions, and verify technical readiness across disconnected ticketing queues—creating multi-day activation delays.',
    challengePoints: [
      'Manual verification across compliance docs, CRM tickets, and technical checklists',
      'Multi-day onboarding wait times stalling enterprise go-live milestones',
      'Repeated engineering escalations for routine configuration lookups',
      'Lack of unified audit trails across cross-team handoffs',
    ],
    architectureSummary:
      'Deployed a stateful multi-agent orchestration layer linked to Clevrr AI’s private documentation and CRM workspace, automating verification steps while logging deterministic audit trails for every handoff.',
    solutionFeatures: [
      {
        title: 'Stateful Multi-Agent Router',
        detail: 'Coordinates specialized onboarding, policy-check, and provisioning agents cleanly.',
      },
      {
        title: 'Citation-Backed Private RAG',
        detail: 'Answers complex compliance and integration queries with exact source references.',
      },
      {
        title: 'CRM & Ticketing Sync',
        detail: 'Updates account status, SLA timers, and owner handoffs automatically in real time.',
      },
      {
        title: 'Deterministic Audit Logs',
        detail: 'Records policy-verified sign-off evidence for every automated onboarding action.',
      },
    ],
    beforeAfter: [
      { metric: 'Enterprise Go-Live Time', before: '5–7 Days', after: 'Under 24 Hours' },
      { metric: 'Concurrent Account Capacity', before: '1x Baseline', after: '3.2x Throughput' },
      { metric: 'Policy Verification Traceability', before: 'Manual Spreadsheets', after: '99.4% Automated Audit' },
    ],
    executionSteps: [
      {
        step: '01',
        title: 'Handoff Bottleneck Mapping',
        detail: 'Audited 14 onboarding stages and isolated repetitive manual configuration checks.',
      },
      {
        step: '02',
        title: 'Stateful Multi-Agent Pipeline',
        detail: 'Built specialized verification and citation-backed retrieval agents with guardrails.',
      },
      {
        step: '03',
        title: 'Human Sign-Off & Telemetry',
        detail: 'Connected SLA alerts and executive audit consoles for regulated enterprise deployments.',
      },
    ],
    outcomes: [
      { metric: '-60%', label: 'Onboarding Cycle Time', detail: 'Cut average enterprise go-live from days to hours.' },
      { metric: '99.4%', label: 'Traceable Execution', detail: 'Full policy-cited verification log on every onboarding step.' },
      { metric: '3.2x', label: 'Solutions Capacity', detail: 'Teams onboard triple the enterprise accounts concurrently.' },
    ],
    clientQuote: {
      quote:
        "Partnering with MindLyft AI has been one of the best decisions for our business. They've helped us outsource various AI services, including a powerful AI chatbot that handles customer queries efficiently and around the clock.",
      author: 'Raghav Mishra',
      role: 'Co-Founder, Clevrr AI',
    },
  },
  {
    slug: 'devionx-technologies',
    index: '02',
    name: 'Devionx Technologies',
    sector: 'Technology Engineering',
    logo: '/assets/clients/devionx-technologies.png',
    image: caseDevionxImg,
    headline: 'AI-Powered SDLC Modernization with Custom SLMs & CI/CD Automation',
    shortSummary:
      'Streamlined software engineering, code optimization, automated documentation, and CI/CD pipelines using task-specific Small Language Models.',
    impactMetric: '24h → 2h',
    impactLabel: 'Feature Cycle Time',
    timeline: '8 Weeks · SDLC AI Automation',
    engagementType: 'Custom SLMs & CI/CD Orchestration',
    stack: ['Task-Specific SLMs', 'Automated Code Review', 'CI/CD Orchestration', 'Auto-Documentation'],
    challenge:
      'As DevionX Technologies scaled concurrent engineering squads and enterprise deliverables, the team encountered classic SDLC bottlenecks—manual development workflows, repetitive coding, long release cycles, and ~$50,000/month operational overhead.',
    challengePoints: [
      '24-hour feature processing cycles driven by repetitive boilerplate and setup overhead',
      'Time-consuming manual code reviews creating pull-request bottlenecks',
      'Inefficient, manual steps across CI/CD testing and release deployment workflows',
      'High ~$50,000 monthly operational overhead with inconsistent technical documentation',
    ],
    architectureSummary:
      'Designed an AI-powered SDLC system powered by compact, task-specific Small Language Models (SLMs) tuned for code generation, optimization, and automated documentation—paired with intelligent CI/CD pipeline automation.',
    solutionFeatures: [
      {
        title: 'Engineering-Tuned SLMs',
        detail: 'Low-latency models tailored for code generation, refactoring, and pattern consistency.',
      },
      {
        title: 'Automated Code & PR Reviews',
        detail: 'Pre-screens pull requests for regressions, edge cases, and architectural standards.',
      },
      {
        title: 'Live Technical Documentation',
        detail: 'Generates and updates API specs and module documentation directly alongside commits.',
      },
      {
        title: 'Intelligent CI/CD Pipelines',
        detail: 'Automates testing gates and release orchestration with minimal manual intervention.',
      },
    ],
    beforeAfter: [
      { metric: 'Feature Processing Time', before: '24 Hours', after: '2 Hours' },
      { metric: 'Engineering Accuracy', before: '85% Baseline', after: '99.5% Verified' },
      { metric: 'Monthly Operational Cost', before: '$50,000 / mo', after: '$15,000 / mo' },
    ],
    executionSteps: [
      {
        step: '01',
        title: 'SDLC Friction Audit',
        detail: 'Identified repetitive boilerplate, manual PR review queues, and fragmented deployment triggers across active repositories.',
      },
      {
        step: '02',
        title: 'Engineering SLM Deployment',
        detail: 'Deployed compact language models tuned for DevionX coding conventions, automated PR feedback, and live documentation synthesis.',
      },
      {
        step: '03',
        title: 'Automated CI/CD Orchestration',
        detail: 'Integrated automated testing gates and zero-touch release pipelines so engineers focus on core architecture.',
      },
    ],
    outcomes: [
      { metric: '24h → 2h', label: 'Feature Processing', detail: 'Compressed feature delivery turnaround from 24 hours down to 2 hours.' },
      { metric: '85% → 99.5%', label: 'Engineering Accuracy', detail: 'Automated SLM code checks and QA gates elevated production reliability.' },
      { metric: '-70%', label: 'Monthly Ops Cost', detail: 'Lowered monthly operational spend from $50,000 down to $15,000.' },
    ],
    clientQuote: {
      quote:
        'Integrating tailored Small Language Models and intelligent CI/CD automation streamlined our entire SDLC—cutting release cycles and operational costs while empowering our developers to focus on core architecture.',
      author: 'Ajay Bade',
      role: 'CEO, DevionX Technologies',
    },
  },
  {
    slug: 'colega-a',
    index: '03',
    name: 'Colega A',
    sector: 'Enterprise Solutions',
    logo: '/assets/clients/colega-a.png',
    image: caseEnterpriseImg,
    headline: 'Unified Enterprise Knowledge Assistant & Cross-Team Search Core',
    shortSummary:
      'Consolidated fragmented SOPs, policy handbooks, and ERP records behind a single role-scoped RAG assistant.',
    impactMetric: '74%',
    impactLabel: 'Faster Query Resolution',
    timeline: '6 Weeks · Enterprise RAG',
    engagementType: 'Private Knowledge AI & SSO',
    stack: ['Hybrid Vector Search', 'Role-Based ACL Sync', 'Citation Grounding', 'Enterprise SSO'],
    challenge:
      'Department leads and new hires spent dozens of minutes searching shared folders, internal wikis, and long email threads for authoritative operational answers.',
    challengePoints: [
      'Critical SOPs scattered across cloud drives, ERP exports, and email threads',
      '20+ minutes lost per operational lookup across HR, finance, and delivery teams',
      'Permission silos preventing safe unified search across confidential documents',
      'New team members relying heavily on senior leads for routine policy questions',
    ],
    architectureSummary:
      'Built a permission-aware Retrieval-Augmented Generation workspace syncing live organizational drives with exact paragraph citations and sub-second hybrid search.',
    solutionFeatures: [
      {
        title: 'ACL-Enforced Hybrid Search',
        detail: 'Respects department permissions automatically on every query and user role.',
      },
      {
        title: 'Paragraph-Level Citations',
        detail: 'Links every answer straight back to the verified internal policy document.',
      },
      {
        title: 'Live Drive & ERP Sync',
        detail: 'Continuously re-indexes updated SOPs without stale cache drift.',
      },
      {
        title: 'Knowledge Gap Telemetry',
        detail: 'Highlights unanswered internal queries so ops teams fill missing docs fast.',
      },
    ],
    beforeAfter: [
      { metric: 'Internal Policy Lookup', before: '20+ Minutes Searching', after: 'Under 8 Seconds' },
      { metric: 'Answer Verifiability', before: 'Unverified Tribal Knowledge', after: '100% Source-Cited' },
      { metric: 'Weekly Lead Time Reclaimed', before: 'Manual Thread Triage', after: '12+ hrs Saved / Lead' },
    ],
    executionSteps: [
      {
        step: '01',
        title: 'Drive & ERP Knowledge Sync',
        detail: 'Connected SharePoint, cloud drives, and policy repositories while preserving access boundaries.',
      },
      {
        step: '02',
        title: 'Citation-First Answer Engine',
        detail: 'Enforced direct document-paragraph linking on every synthesized response.',
      },
      {
        step: '03',
        title: 'Department Rollout',
        detail: 'Launched across HR, finance, and operations with query gap analytics.',
      },
    ],
    outcomes: [
      { metric: '74%', label: 'Faster Answers', detail: 'Internal operational questions resolved in under 8 seconds.' },
      { metric: '100%', label: 'Source-Cited Outputs', detail: 'Every claim backed by verifiable internal documents.' },
      { metric: '12+ hrs', label: 'Saved Weekly / Lead', detail: 'Returned to strategic operations instead of folder digging.' },
    ],
    clientQuote: {
      quote:
        'Our teams went from digging through folders for twenty minutes to receiving instant, source-cited answers they can trust immediately.',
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
    headline: 'Distributed Sprint Intelligence & Automated Delivery Briefing Hub',
    shortSummary:
      'Eliminated cross-timezone handoff delays by turning raw specs, PR activity, and QA notes into live operational digests.',
    impactMetric: '2.8x',
    impactLabel: 'Cross-Team Velocity',
    timeline: '7 Weeks · Delivery Intelligence',
    engagementType: 'Custom AI & Workspace Sync',
    stack: ['Workspace Connectors', 'Compact Domain LLM', 'Blocker Detection', 'Daily Digest Engine'],
    challenge:
      'Distributed engineering and design squads struggled with context loss between client requirements, sprint changes, and QA sign-off notes.',
    challengePoints: [
      'Timezone gaps causing 12–24 hour wait loops for sprint dependency updates',
      'Fragmented status spread across issue trackers, QA sheets, and chat threads',
      'Hours spent preparing manual weekly client and leadership status decks',
      'Late visibility into unresolved QA blockers prior to milestone reviews',
    ],
    architectureSummary:
      'Engineered an automated delivery briefing system that indexes sprint threads, highlights unresolved blockers early, and delivers crisp daily status digests across squads.',
    solutionFeatures: [
      {
        title: 'Cross-Tool Signal Sync',
        detail: 'Aggregates issue trackers, repository activity, and QA notes automatically.',
      },
      {
        title: 'Early Blocker Detection',
        detail: 'Flags stalled dependencies and scope changes ahead of morning standups.',
      },
      {
        title: 'Role-Tailored Daily Digests',
        detail: 'Prepares concise technical and executive milestone readiness summaries.',
      },
      {
        title: 'Zero-Slide Client Updates',
        detail: 'Replaces manual deck formatting with verified live sprint snapshots.',
      },
    ],
    beforeAfter: [
      { metric: 'Spec-to-Build Handoff', before: '12–24 hr Async Lag', after: '2.8x Faster Velocity' },
      { metric: 'Weekly Status Meetings', before: 'Heavy Sync Overhead', after: '-48% Call Load' },
      { metric: 'Team Workflow Adoption', before: 'Scattered Trackers', after: '98% Daily Usage' },
    ],
    executionSteps: [
      {
        step: '01',
        title: 'Signal & Spec Normalization',
        detail: 'Unified project requirement docs, issue trackers, and QA logs.',
      },
      {
        step: '02',
        title: 'Automated Blocker Routing',
        detail: 'Flagged dependency bottlenecks before morning standups across regions.',
      },
      {
        step: '03',
        title: 'Executive Delivery Briefs',
        detail: 'Generated structured milestone readiness reports without manual slide prep.',
      },
    ],
    outcomes: [
      { metric: '2.8x', label: 'Handoff Speed', detail: 'Faster progression from specification to verified production build.' },
      { metric: '-48%', label: 'Status Meetings', detail: 'Replaced repetitive sync calls with live operational clarity.' },
      { metric: '98%', label: 'Daily Team Adoption', detail: 'Embedded smoothly into everyday product workflows.' },
    ],
    clientQuote: {
      quote:
        'MindLyft AI bridged strategy and execution effortlessly, giving our distributed teams live clarity every single hour.',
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
    headline: '24/7 Omnichannel Conversational Commerce & Order Concierge',
    shortSummary:
      'Turned after-hours buyer questions on web and WhatsApp into guided catalog discovery and instant checkout orders.',
    impactMetric: '+42%',
    impactLabel: 'Lead-to-Order Lift',
    timeline: '5 Weeks · Conversational Commerce',
    engagementType: 'WhatsApp & Web AI Agent',
    stack: ['WhatsApp Business AI', 'Live SKU Search', 'Inventory API Sync', 'Automated Checkout'],
    challenge:
      'High inbound buyer inquiries outside office hours went unanswered until the next morning, causing cart abandonment and lost wholesale conversions.',
    challengePoints: [
      'Unanswered evening and weekend product queries on web chat and WhatsApp',
      'Manual stock and bulk pricing checks delaying buyer purchase intent',
      'High cart drop-off when shoppers waited hours for compatibility answers',
      'Disconnected lead capture between messaging apps and backend CRM',
    ],
    architectureSummary:
      'Deployed an omnichannel conversational commerce assistant synced with live SKU inventory, pricing rules, and instant checkout links across web and WhatsApp.',
    solutionFeatures: [
      {
        title: 'Live SKU & Stock Concierge',
        detail: 'Answers variant specs, availability, and wholesale tier pricing instantly.',
      },
      {
        title: 'WhatsApp & Web Checkout Links',
        detail: 'Generates pre-filled cart links inside the conversation to close orders fast.',
      },
      {
        title: '24/7 Guided Discovery',
        detail: 'Qualifies buyer needs and narrows down matching catalog SKUs automatically.',
      },
      {
        title: 'Direct CRM Lead Attribution',
        detail: 'Hands high-value bulk inquiries to account reps with complete context.',
      },
    ],
    beforeAfter: [
      { metric: 'First Buyer Response', before: 'Next-Morning Delays', after: '<12 Seconds 24/7' },
      { metric: 'Inquiry-to-Order Rate', before: 'Baseline Funnel', after: '+42% Conversion Lift' },
      { metric: 'After-Hours Lead Capture', before: 'Frequent Drop-Offs', after: '100% CRM Logged' },
    ],
    executionSteps: [
      {
        step: '01',
        title: 'Catalog & Pricing Indexing',
        detail: 'Structured product variants, bulk tiers, and shipping SLAs for instant lookup.',
      },
      {
        step: '02',
        title: '24/7 Guided Buyer Agent',
        detail: 'Automated product comparisons, stock availability checks, and cart links.',
      },
      {
        step: '03',
        title: 'CRM Lead Attribution',
        detail: 'Synced high-value enterprise inquiries directly to account managers.',
      },
    ],
    outcomes: [
      { metric: '+42%', label: 'Order Conversion', detail: 'Higher checkout completion across mobile and WhatsApp channels.' },
      { metric: '<12s', label: 'First Response Time', detail: 'Instant 24/7 stock and specification answers.' },
      { metric: '100%', label: 'CRM Lead Capture', detail: 'Zero missed inbound inquiries after business hours.' },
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
    headline: 'Bespoke Visual Jewellery Concierge & VIP Showroom Booking Suite',
    shortSummary:
      'Connected bridal & bespoke buyers with visual catalog recommendations and personalized private showroom consultations.',
    impactMetric: '+48%',
    impactLabel: 'Private Consultations',
    timeline: '6 Weeks · Luxury Clienteling AI',
    engagementType: 'Visual Concierge & WhatsApp CRM',
    stack: ['Visual Collection Matching', 'WhatsApp VIP Concierge', 'Vault Stock Sync', 'Appointment CRM'],
    challenge:
      'Prospective bridal and fine-jewellery clients often browsed passively online without an effortless way to match design motifs, check custom lead times, or reserve private stylist sessions.',
    challengePoints: [
      'High-intent bridal shoppers leaving static galleries without booking appointments',
      'Manual back-and-forth over custom craftsmanship timelines and vault availability',
      'Boutique stylists lacking advance preference context prior to private visits',
      'Fragmented follow-up between digital catalog inquiries and showroom advisors',
    ],
    architectureSummary:
      'Created a high-touch digital clienteling assistant integrating curated visual piece matching with automated showroom booking and stylist prep briefs.',
    solutionFeatures: [
      {
        title: 'Visual Motif Matching',
        detail: 'Pairs bridal aesthetics and gemstone cuts with curated heritage pieces.',
      },
      {
        title: 'VIP WhatsApp Clienteling',
        detail: 'Shares lookbook previews and answers custom order lead times gracefully.',
      },
      {
        title: 'Private Showroom Scheduling',
        detail: 'Books boutique advisor slots aligned with real-time vault availability.',
      },
      {
        title: 'Advisor Tray Briefings',
        detail: 'Delivers shortlisted pieces and preferences to stylists before client arrival.',
      },
    ],
    beforeAfter: [
      { metric: 'Showroom Consultation Rate', before: 'Passive Web Browsing', after: '+48% VIP Bookings' },
      { metric: 'Piece Shortlisting Time', before: 'Days of Messaging', after: '3x Faster Discovery' },
      { metric: 'Boutique CRM Continuity', before: 'Disconnected Notes', after: '99% Preference Sync' },
    ],
    executionSteps: [
      {
        step: '01',
        title: 'Heritage Catalog Structuring',
        detail: 'Indexed motifs, gemstone cuts, metalwork styles, and customization timelines.',
      },
      {
        step: '02',
        title: 'VIP WhatsApp Concierge',
        detail: 'Provided instant collection previews and direct stylist appointment scheduling.',
      },
      {
        step: '03',
        title: 'Showroom Tray Briefings',
        detail: 'Delivered client preference profiles to boutique advisors prior to arrival.',
      },
    ],
    outcomes: [
      { metric: '+48%', label: 'Showroom Bookings', detail: 'Stronger digital-to-boutique consultation conversion.' },
      { metric: '3x', label: 'Faster Style Shortlisting', detail: 'Buyers narrow down bespoke options within minutes.' },
      { metric: '99%', label: 'Advisor Continuity', detail: 'Every preference captured seamlessly in boutique CRM.' },
    ],
    clientQuote: {
      quote:
        'MindLyft AI brought digital precision to our bespoke jewellery consultations while preserving the personal exclusivity our clients expect.',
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
    headline: 'Centralized Omnichannel AI Support & Voice Agent Ecosystem',
    shortSummary:
      'Handled 6x more customer interactions across web, WhatsApp, email, and phone calls while eliminating 4-hour support delays.',
    impactMetric: '4h → 30s',
    impactLabel: 'Response Speed',
    timeline: '6 Weeks · Omnichannel AI Support',
    engagementType: 'AI Chatbot & Voice Agent Ecosystem',
    stack: ['AI Support Chatbot', 'Natural AI Voice Agent', 'Live Product KB Sync', 'Human Escalation Flows'],
    challenge:
      'VRAMP Automations experienced a surge of ~500 daily inquiries across website, WhatsApp, email, and phone calls covering specifications, quotations, warranties, and installation guidance—causing 4-hour average response delays and 72% CSAT.',
    challengePoints: [
      'Growing ~500 daily support inquiries across web, WhatsApp, email, and phone lines',
      '4-hour average customer response delays on specifications, warranties, and quotes',
      'Limited after-hours coverage causing missed dealer and buyer opportunities',
      'Heavy manual ticket volume capping customer satisfaction at 72%',
    ],
    architectureSummary:
      'Engineered a centralized AI customer support ecosystem unifying an intelligent multi-channel chatbot, a natural conversational AI voice agent for calls, real-time retrieval over VRAMP’s internal technical documentation, and seamless human escalation.',
    solutionFeatures: [
      {
        title: 'Multi-Channel AI Chatbot',
        detail: 'Resolves spec, quotation, and warranty queries instantly on website and messaging.',
      },
      {
        title: 'Natural AI Voice Agent',
        detail: 'Handles live inbound customer and dealer phone calls 24/7 with human-like clarity.',
      },
      {
        title: 'Live Product KB Sync',
        detail: 'Pulls verified answers straight from internal technical manuals and spec sheets.',
      },
      {
        title: 'Seamless Human Escalation',
        detail: 'Transfers complex custom engineering requests to specialists with full context.',
      },
    ],
    beforeAfter: [
      { metric: 'Average Response Time', before: '4 Hours', after: '30 Seconds' },
      { metric: 'Customer Satisfaction (CSAT)', before: '72% Baseline', after: '94% Rating' },
      { metric: 'Daily Manual Tickets', before: '500 / day', after: '75 / day (6x Scale)' },
    ],
    executionSteps: [
      {
        step: '01',
        title: 'Technical KB & Inquiry Mapping',
        detail: 'Indexed product specifications, warranty terms, installation guides, and quotation workflows into a live retrieval core.',
      },
      {
        step: '02',
        title: 'AI Chatbot & Voice Agent Launch',
        detail: 'Deployed instant multi-channel web/WhatsApp chat alongside natural AI phone agents with 24/7 availability.',
      },
      {
        step: '03',
        title: 'Seamless Human Hand-Off',
        detail: 'Routed complex engineering and custom quote requests directly to specialists with full conversation context.',
      },
    ],
    outcomes: [
      { metric: '4h → 30s', label: 'Response Speed', detail: 'Cut multi-channel support wait times from 4 hours down to 30 seconds.' },
      { metric: '72% → 94%', label: 'Customer Satisfaction', detail: 'Instant, accurate technical responses raised CSAT by 22 points.' },
      { metric: '500 → 75', label: 'Daily Manual Tickets', detail: 'Reduced daily manual ticket load by 85% while unlocking 6x interaction capacity.' },
    ],
    clientQuote: {
      quote:
        'Deploying a unified AI chatbot and voice agent connected to our product knowledge base let us handle six times more customer interactions instantly while freeing our team for high-value growth.',
      author: 'Vikramaditya Rao',
      role: 'Operations & Support Leadership, V-Ramp Automation',
    },
  },
  {
    slug: 'rovel-drives',
    index: '08',
    name: 'Rovel Drives',
    sector: 'Mobility & Drives',
    logo: '/assets/clients/rovel-drives.png',
    image: caseRovelImg,
    headline: 'Predictive Drivetrain Telemetry & Service Dispatch AI',
    shortSummary:
      'Connected live motor controller telemetry with early thermal/wear anomaly alerts and automated dealer service workflows.',
    impactMetric: '-44%',
    impactLabel: 'Maintenance Overheads',
    timeline: '9 Weeks · Fleet Telemetry AI',
    engagementType: 'Predictive IoT & Service Automation',
    stack: ['Time-Series Anomaly ML', 'Thermal Drift Alerts', 'Dealer Diagnostic Copilot', 'Fleet APIs'],
    challenge:
      'Electric drive assemblies operating across varied field conditions lacked early-warning diagnostics for thermal spikes and bearing wear, leading to reactive service calls.',
    challengePoints: [
      'Unpredictable thermal spikes and bearing fatigue discovered only after downtime',
      'Reactive emergency service dispatches inflating dealer maintenance expenses',
      'Fragmented controller logs slowing root-cause triage for field technicians',
      'No fleet-wide baseline comparing torque vs. temperature profiles over time',
    ],
    architectureSummary:
      'Built an automated telemetry diagnostics pipeline that models baseline torque/thermal profiles, predicts component wear days in advance, and generates ready-to-act service briefs.',
    solutionFeatures: [
      {
        title: 'Time-Series Telemetry Stream',
        detail: 'Ingests live RPM, current draw, torque load, and thermal sensor curves safely.',
      },
      {
        title: '7-Day Early Wear Forecasting',
        detail: 'Detects subtle bearing and thermal drift patterns well before failure thresholds.',
      },
      {
        title: 'Dealer Diagnostic Copilot',
        detail: 'Auto-prepares service checklists and spare part dispatches for technicians.',
      },
      {
        title: 'Fleet Health Console',
        detail: 'Surfaces unit-by-unit reliability trends across commercial mobility deployments.',
      },
    ],
    beforeAfter: [
      { metric: 'Unplanned Service Cost', before: 'Reactive Breakdowns', after: '-44% Maintenance Spend' },
      { metric: 'Anomaly Detection Lead', before: 'Post-Fault Triage', after: '7 Days Early Warning' },
      { metric: 'Fleet Telemetry Visibility', before: 'Manual Log Pulls', after: '100% Live Diagnostics' },
    ],
    executionSteps: [
      {
        step: '01',
        title: 'Controller Telemetry Ingestion',
        detail: 'Streamed RPM, current draw, and thermal data securely from deployed drive fleets.',
      },
      {
        step: '02',
        title: 'Early Anomaly Forecasting',
        detail: 'Trained drift models surfacing bearing and thermal warnings days ahead of thresholds.',
      },
      {
        step: '03',
        title: 'Dealer Service Copilot',
        detail: 'Auto-generated troubleshooting checklists and part dispatches for field technicians.',
      },
    ],
    outcomes: [
      { metric: '-44%', label: 'Unplanned Service Cost', detail: 'Shifted maintenance from emergency breakdowns to planned service.' },
      { metric: '7 Days', label: 'Early Warning Lead', detail: 'Surfaced thermal anomalies well ahead of hardware strain.' },
      { metric: '100%', label: 'Fleet Telemetry Clarity', detail: 'Live health diagnostics across deployed drive assemblies.' },
    ],
    clientQuote: {
      quote:
        'Predictive thermal and torque intelligence across our deployed drives gave our engineering and dealer service teams clarity we never had before.',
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
    headline: 'Automated Lead Routing, Sales Intelligence & Revenue Forecasting',
    shortSummary:
      'Unified inbound campaign capture, SLA follow-up reminders, and AI-assisted quarterly pipeline forecasting.',
    impactMetric: '+56%',
    impactLabel: 'Pipeline Velocity',
    timeline: '6 Weeks · Revenue Intelligence',
    engagementType: 'CRMS & Sales Automation',
    stack: ['Lead Qualification AI', 'Round-Robin Assignment', 'Follow-Up SLA Alerts', 'Pipeline Forecasting'],
    challenge:
      'Rapid commercial expansion left inbound leads spread across spreadsheets and ad forms, slowing rep follow-up speed and hiding real deal-stage momentum.',
    challengePoints: [
      'Inbound campaign and referral leads trapped in disconnected spreadsheets',
      'Slow manual lead assignment causing cold follow-ups on hot commercial accounts',
      'Missed follow-up windows without automated SLA reminders or escalation',
      'Unreliable weekly revenue forecasts built from manual rep guesses',
    ],
    architectureSummary:
      'Deployed MindLyft CRMS pipelines with automatic lead scoring, instant rep routing, missed follow-up escalations, and real-time forecast dashboards.',
    solutionFeatures: [
      {
        title: 'Unified Multi-Channel Capture',
        detail: 'Consolidates website forms, ads, and partner referrals into one live schema.',
      },
      {
        title: 'Priority Load-Balanced Routing',
        detail: 'Assigns high-intent inquiries instantly to available sales representatives.',
      },
      {
        title: 'Automated Follow-Up SLAs',
        detail: 'Triggers reminders and missed-touch alerts before momentum cools down.',
      },
      {
        title: 'AI Revenue Forecasting',
        detail: 'Predicts stage conversion velocity and quota attainment accurately each week.',
      },
    ],
    beforeAfter: [
      { metric: 'Pipeline Progression Speed', before: 'Manual Spreadsheet Triage', after: '+56% Faster Velocity' },
      { metric: 'Follow-Up Leakage', before: 'Missed Ad-Form Leads', after: 'Zero Dropped Follow-Ups' },
      { metric: 'Forecast Reliability', before: 'Manual Estimates', after: '94% Precision' },
    ],
    executionSteps: [
      {
        step: '01',
        title: 'Multi-Channel Lead Capture',
        detail: 'Consolidated website, ad forms, and partner referrals into one live schema.',
      },
      {
        step: '02',
        title: 'Smart Priority Assignment',
        detail: 'Routed high-intent leads immediately to balanced sales reps.',
      },
      {
        step: '03',
        title: 'Live Revenue Telemetry',
        detail: 'Delivered accurate weekly stage conversion and quota attainment views.',
      },
    ],
    outcomes: [
      { metric: '+56%', label: 'Pipeline Progression', detail: 'Faster movement from first inquiry to qualified commercial proposal.' },
      { metric: 'Zero', label: 'Dropped Follow-Ups', detail: 'Automated SLA reminders keep every active lead engaged.' },
      { metric: '94%', label: 'Forecast Precision', detail: 'Dependable weekly revenue visibility for leadership.' },
    ],
    clientQuote: {
      quote:
        "MindLyft AI didn't just implement a solution—they transformed our entire customer support operation. The AI chatbot handles complex queries with remarkable accuracy, and our team can now focus on high-value interactions.",
      author: 'Kartikey Vyas',
      role: 'Founder, Prakior Solutions',
    },
  },
  {
    slug: 'derma-space-clinic',
    index: '10',
    name: 'Derma Space Skin & Hair Clinic',
    sector: 'Healthcare & Clinics',
    logo: '/assets/clients/derma-space-clinic.png',
    image: caseDermaImg,
    headline: 'AI Voice Agent & Automated Patient Scheduling Transformation',
    shortSummary:
      'Cut patient no-shows from 25% down to 5%, trimmed weekly scheduling admin from 40 hours to 8 hours, and boosted patient satisfaction to 96%.',
    impactMetric: '25% → 5%',
    impactLabel: 'Patient No-Show Drop',
    timeline: '5 Weeks · Healthcare Voice & Scheduling AI',
    engagementType: 'AI Voice Agent & Clinic Automation',
    stack: ['AI Voice Agent', 'Website Slot Scheduling', 'Live Doctor Calendar Sync', 'Automated Reminders'],
    challenge:
      'Derma Space Clinic struggled with manual handling of patient appointment bookings, confirmation calls, and follow-up tracking—consuming over 40 hours of staff time per week and resulting in a 25% patient no-show rate.',
    challengePoints: [
      '40+ hours weekly lost by front-desk staff on manual booking and confirmation calls',
      'High 25% patient no-show rate disrupting specialist consultation schedules',
      'Booking delays and phone queue congestion outside peak clinic reception hours',
      'Inconsistent post-visit follow-up tracking hurting overall patient experience',
    ],
    architectureSummary:
      'Deployed an intelligent AI Voice Agent paired with automated website appointment scheduling—synced directly with live doctor availability calendars, smart confirmations, and automated patient reminders.',
    solutionFeatures: [
      {
        title: '24/7 AI Voice Receptionist',
        detail: 'Answers patient calls naturally to book, confirm, or reschedule clinic visits.',
      },
      {
        title: 'Automated Web Slot Booking',
        detail: 'Lets patients pick verified dermatology & hair specialist slots directly online.',
      },
      {
        title: 'Live Doctor Calendar Sync',
        detail: 'Prevents double bookings with real-time specialist schedule synchronization.',
      },
      {
        title: 'Smart Reminders & Follow-Ups',
        detail: 'Delivers timely pre-visit confirmations and care check-ins automatically.',
      },
    ],
    beforeAfter: [
      { metric: 'Patient No-Show Rate', before: '25% Missed Visits', after: '5% (80% Reduction)' },
      { metric: 'Weekly Admin Scheduling Time', before: '40+ hrs / week', after: '8 hrs / week (-80%)' },
      { metric: 'Patient Satisfaction Score', before: '78% Baseline', after: '96% Rating' },
    ],
    executionSteps: [
      {
        step: '01',
        title: 'Doctor Calendar & Slot Sync',
        detail: 'Connected specialist availability across dermatology and trichology consultation tracks in real time.',
      },
      {
        step: '02',
        title: 'AI Voice & Web Booking Agent',
        detail: 'Automated inbound appointment calls, rescheduling requests, and instant web booking confirmations.',
      },
      {
        step: '03',
        title: 'Automated Reminder Cadence',
        detail: 'Scheduled smart pre-visit confirmations and follow-up check-ins without front-desk manual calling.',
      },
    ],
    outcomes: [
      { metric: '25% → 5%', label: 'No-Show Rate Drop', detail: 'Automated voice and reminder workflows cut missed appointments by 80%.' },
      { metric: '40h → 8h', label: 'Weekly Admin Workload', detail: 'Saved 32+ staff hours every week so coordinators focus on patient care.' },
      { metric: '78% → 96%', label: 'Patient Satisfaction', detail: 'Seamless 24/7 booking and proactive reminders transformed clinic experience.' },
    ],
    clientQuote: {
      quote:
        'The voice agent system has revolutionized our patient scheduling. No-shows dropped from 25% to 5%, and our staff can finally focus on what matters—patient care.',
      author: 'Dr. Poonam Patil',
      role: 'Founder, Dermaspace Clinic',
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
      'Nine proprietary platforms including CALIBUPX, EMELLOS, AWFICIO, AWFISHUB, and Mindlyft Finance',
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
        detail: 'Ship flagship products (EMELLOS, Mindlyft Finance, ERP) and feed insights into live training.',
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



