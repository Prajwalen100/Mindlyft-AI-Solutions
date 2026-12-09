import { PRODUCT_EXPERIENCES } from '../src/data/productExperiences';
import { CMS_MODULES, hashPassword, publishPageSnapshot } from './cmsHelpers';
import { db } from './db';

export function seedCmsIfEmpty(): void {
  const roleCount = db.prepare('SELECT COUNT(*) AS cnt FROM admin_roles').get() as { cnt: number };
  if (roleCount.cnt > 0) {
    return;
  }

  // 1. Seed Roles & Permissions
  const roles = [
    {
      slug: 'super_admin',
      name: 'Super Admin',
      description: 'Full unrestricted access to all CMS modules, settings, publishing, and admin users.',
      isSystem: 1,
    },
    {
      slug: 'content_manager',
      name: 'Content Manager',
      description: 'Can create, edit, delete, and publish pages, sections, media, and content modules.',
      isSystem: 1,
    },
    {
      slug: 'editor',
      name: 'Editor',
      description: 'Can create and edit draft content and upload media, without publishing or deleting.',
      isSystem: 1,
    },
    {
      slug: 'viewer',
      name: 'Viewer',
      description: 'Read-only access to inspect CMS pages, content modules, and logs.',
      isSystem: 1,
    },
  ];

  const insertRole = db.prepare(
    'INSERT INTO admin_roles (slug, name, description, is_system) VALUES (?, ?, ?, ?)'
  );
  const insertPerm = db.prepare(
    `INSERT INTO admin_permissions (role_id, module, can_view, can_create, can_edit, can_delete, can_publish)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  );

  const roleIds: Record<string, number> = {};
  for (const r of roles) {
    const res = insertRole.run(r.slug, r.name, r.description, r.isSystem);
    const rId = Number(res.lastInsertRowid);
    roleIds[r.slug] = rId;

    for (const mod of CMS_MODULES) {
      if (r.slug === 'super_admin') {
        insertPerm.run(rId, mod, 1, 1, 1, 1, 1);
      } else if (r.slug === 'content_manager') {
        const isAdminOnly = mod === 'users' || mod === 'settings' || mod === 'logs';
        insertPerm.run(
          rId,
          mod,
          mod === 'users' ? 0 : 1,
          isAdminOnly ? 0 : 1,
          isAdminOnly ? 0 : 1,
          isAdminOnly ? 0 : 1,
          isAdminOnly ? 0 : 1
        );
      } else if (r.slug === 'editor') {
        const canWrite = !['users', 'settings', 'logs', 'navigation', 'seo'].includes(mod);
        const canSee = mod !== 'users';
        insertPerm.run(rId, mod, canSee ? 1 : 0, canWrite ? 1 : 0, canWrite ? 1 : 0, 0, 0);
      } else {
        insertPerm.run(rId, mod, mod === 'users' ? 0 : 1, 0, 0, 0, 0);
      }
    }
  }

  // 2. Default Super Admin User
  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@mindlyftai.com').trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || 'MindLyft@2026!';
  const adminRes = db
    .prepare(
      'INSERT INTO admin_users (full_name, email, password_hash, role_id, is_active) VALUES (?, ?, ?, ?, 1)'
    )
    .run('MindLyft Super Admin', adminEmail, hashPassword(adminPassword), roleIds.super_admin);
  const superAdminId = Number(adminRes.lastInsertRowid);

  // 3. Global Settings
  db.prepare(
    `INSERT INTO global_settings (
      id, site_name, site_tagline, logo_url, favicon_url,
      contact_email, contact_number, company_address, branches,
      social_links_json, footer_description, footer_copyright,
      header_settings_json, seo_defaults_json, analytics_id,
      privacy_url, terms_url, cookies_url
    ) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    'MindLyft AI',
    'AI & IT Solution',
    '/assets/mindlyft-mark.png',
    '/assets/mindlyft-mark.png',
    'solutions@mindlyftai.com',
    '+91 99703 44421',
    '2nd Floor, ABC Tiara, opposite Akurdi Railway Station Road, Pradhikaran, Nigdi, Pimpri-Chinchwad, Maharashtra 411044',
    'Shivajinagar – Lucknow – Delhi',
    JSON.stringify({
      linkedin: 'https://www.linkedin.com/company/mindlyft-ai',
      instagram: 'https://www.instagram.com/mindlyftai',
      facebook: 'https://www.facebook.com/mindlyftai',
      youtube: 'https://www.youtube.com/@mindlyftai',
      website: 'https://www.mindlyftai.com',
    }),
    'Purpose-driven Artificial Intelligence, Robotics, Drones, R&D, and enterprise software engineered for real-world scale.',
    '© 2026 MindLyft AI. All rights reserved.',
    JSON.stringify({
      loginLabel: 'Login',
      loginUrl: '/login',
      loginVisible: true,
      ctaLabel: '',
      ctaUrl: '/portfolio#our-clients',
      ctaVisible: false,
      stickyHeader: false,
    }),
    JSON.stringify({
      defaultTitleSuffix: ' | MindLyft AI',
      defaultDescription:
        'MindLyft AI is a purpose-driven technology company building AI-powered solutions, robotics, drones, and intelligent enterprise software.',
      defaultOgImage: '/assets/mindlyft-mark.png',
    }),
    '',
    '/privacy',
    '/terms',
    '/cookies'
  );

  // 4. Navigation Items
  const insertNav = db.prepare(
    `INSERT INTO navigation_items (location, parent_id, label, url, is_external, is_visible, display_order, open_in_new_tab)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  );
  const headerNav = [
    { label: 'Home', url: '/' },
    { label: 'Portfolio', url: '/portfolio' },
    { label: 'Products', url: '/products' },
    { label: 'Services', url: '/services' },
    { label: 'R&D', url: '/rd' },
    { label: 'Team', url: '/team' },
  ];
  headerNav.forEach((n, idx) => insertNav.run('header', null, n.label, n.url, 0, 1, idx + 1, 0));

  const footerCompany = [
    { label: 'About Us', url: '/portfolio#about' },
    { label: 'Our Journey', url: '/portfolio#journey' },
    { label: 'Portfolio', url: '/portfolio' },
    { label: 'Services', url: '/services' },
    { label: 'Team', url: '/team' },
  ];
  footerCompany.forEach((n, idx) =>
    insertNav.run('footer_company', null, n.label, n.url, 0, 1, idx + 1, 0)
  );

  const footerLegal = [
    { label: 'Client Login', url: '/login' },
    { label: 'Privacy Policy', url: '/privacy' },
    { label: 'Terms & Conditions', url: '/terms' },
    { label: 'Cookie Policy', url: '/cookies' },
  ];
  footerLegal.forEach((n, idx) =>
    insertNav.run('footer_legal', null, n.label, n.url, 0, 1, idx + 1, 0)
  );

  // 5. Pages & SEO Metadata
  const insertPage = db.prepare(
    `INSERT INTO website_pages (title, slug, page_type, description, featured_image, status, nav_visible, published_at, updated_by)
     VALUES (?, ?, ?, ?, ?, 'published', ?, datetime('now'), ?)`
  );
  const insertSeo = db.prepare(
    `INSERT INTO seo_metadata (page_id, seo_title, meta_description, og_image, social_title, social_description, canonical_url, robots_index)
     VALUES (?, ?, ?, ?, ?, ?, ?, 'index')`
  );
  const insertSection = db.prepare(
    `INSERT INTO page_sections (page_id, section_key, section_type, title, subheading, description, content_json, display_order, is_visible, desktop_visible, mobile_visible, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 1, 'published')`
  );

  const pagesSeed = [
    {
      title: 'Home',
      slug: '/',
      pageType: 'system_home',
      description: 'MindLyft AI homepage showcasing 3D AI hero, purpose, capabilities, differentiators, testimonials, FAQ, and events.',
      seoTitle: 'MindLyft AI | Intelligence That Inspires. Innovation That Transforms.',
      seoDesc:
        'MindLyft AI is a purpose-driven technology company building AI-powered solutions, robotics, drones, and intelligent enterprise software.',
      navVisible: 1,
    },
    {
      title: 'Portfolio',
      slug: '/portfolio',
      pageType: 'system_portfolio',
      description: 'MindLyft AI portfolio, metrics, core pillars, collaborations, executive leadership, and client case studies.',
      seoTitle: 'Portfolio & Client Case Studies | MindLyft AI',
      seoDesc: 'Explore MindLyft AI enterprise deployments, client outcomes, and institutional collaborations.',
      navVisible: 1,
    },
    {
      title: 'Products',
      slug: '/products',
      pageType: 'system_products',
      description: 'Enterprise AI software suite including EMELLOS, HRMS, CRMS, ERP, Department Monitoring, and Sales Tracker.',
      seoTitle: 'Enterprise AI Products | MindLyft AI',
      seoDesc: 'Discover EMELLOS, HRMS, CRMS, ERP, Department Monitoring System, and Sales Tracker.',
      navVisible: 1,
    },
    {
      title: 'Services',
      slug: '/services',
      pageType: 'system_services',
      description: 'Twelve specialized AI, agentic automation, LLM/SLM, data engineering, and custom software practices.',
      seoTitle: 'AI & Engineering Services | MindLyft AI',
      seoDesc: 'Enterprise AI consulting, multi-agent systems, custom LLMs, RAG, and software engineering services.',
      navVisible: 1,
    },
    {
      title: 'R&D',
      slug: '/rd',
      pageType: 'system_rd',
      description: 'Seven multidisciplinary R&D labs across AI Lab, Robotics, Drones, App Dev, Software, Prototyping, and VR.',
      seoTitle: 'Research & Development Labs | MindLyft AI',
      seoDesc: 'Explore MindLyft AI research labs in AI, Robotics, Drones, VR & Spatial Computing, and Rapid Prototyping.',
      navVisible: 1,
    },
    {
      title: 'Team',
      slug: '/team',
      pageType: 'system_team',
      description: 'Executive leadership and core engineering specialists behind MindLyft AI.',
      seoTitle: 'Leadership & Engineering Team | MindLyft AI',
      seoDesc: 'Meet the executive leadership and core engineering specialists at MindLyft AI.',
      navVisible: 1,
    },
    {
      title: 'Privacy Policy',
      slug: '/privacy',
      pageType: 'system_legal',
      description: 'MindLyft AI Privacy Policy.',
      seoTitle: 'Privacy Policy | MindLyft AI',
      seoDesc: 'How MindLyft AI collects, uses, and protects your information.',
      navVisible: 0,
    },
    {
      title: 'Terms & Conditions',
      slug: '/terms',
      pageType: 'system_legal',
      description: 'MindLyft AI Terms & Conditions.',
      seoTitle: 'Terms & Conditions | MindLyft AI',
      seoDesc: 'Terms governing use of MindLyft AI website, products, and portal.',
      navVisible: 0,
    },
    {
      title: 'Cookie Policy',
      slug: '/cookies',
      pageType: 'system_legal',
      description: 'MindLyft AI Cookie Policy.',
      seoTitle: 'Cookie Policy | MindLyft AI',
      seoDesc: 'Minimal session architecture and cookie disclosures for MindLyft AI.',
      navVisible: 0,
    },
  ];

  const pageIds: Record<string, number> = {};
  for (const p of pagesSeed) {
    const res = insertPage.run(
      p.title,
      p.slug,
      p.pageType,
      p.description,
      '/assets/mindlyft-mark.png',
      p.navVisible,
      superAdminId
    );
    const pId = Number(res.lastInsertRowid);
    pageIds[p.slug] = pId;
    insertSeo.run(
      pId,
      p.seoTitle,
      p.seoDesc,
      '/assets/mindlyft-mark.png',
      p.seoTitle,
      p.seoDesc,
      p.slug === '/' ? 'https://www.mindlyftai.com/' : `https://www.mindlyftai.com${p.slug}`
    );
  }

  // 6. Seed Page Sections
  // --- HOME PAGE SECTIONS ---
  const homeId = pageIds['/'];
  insertSection.run(
    homeId,
    'home-hero',
    'hero',
    'Building Digital Solutions That Matter',
    'Interactive 3D AI Hero',
    'We empower organizations with AI that turns complex challenges into real-world outcomes.',
    JSON.stringify({
      primaryButtonText: 'Start Your Project',
      primaryButtonLink: 'collab:Start a Project',
      alignment: 'center',
      bgType: 'default',
    }),
    1,
    1
  );

  insertSection.run(
    homeId,
    'home-future-capabilities',
    'services_grid',
    'How MindLyft AI',
    'Vision & Future Capabilities',
    'Five foundational pillars uniting applied artificial intelligence, autonomous robotics, and cloud platforms into practical enterprise intelligence.',
    JSON.stringify({
      highlightText: 'Sees the Future',
      capabilities: [
        {
          id: 'ai',
          number: '01',
          title: 'Artificial Intelligence',
          summary: 'Practical machine learning and generative AI for enterprise workflows.',
        },
        {
          id: 'automation',
          number: '02',
          title: 'Intelligent Automation',
          summary: 'Automate repetitive workflows across teams and customer touchpoints.',
        },
        {
          id: 'robotics',
          number: '03',
          title: 'Robotics and Smart Systems',
          summary: 'Smart robotics, drones, and connected devices for real-world work.',
        },
        {
          id: 'rd',
          number: '04',
          title: 'Research and Development',
          summary: 'Turn research into tested hardware and software prototypes.',
        },
        {
          id: 'transformation',
          number: '05',
          title: 'Digital Transformation',
          summary: 'Connect cloud platforms, enterprise software, and mobile tools.',
        },
      ],
      alignment: 'center',
      bgType: 'default',
    }),
    2,
    1
  );

  insertSection.run(
    homeId,
    'home-about-purpose',
    'text_content',
    'Intelligence That Moves',
    'About MindLyft AI',
    'Headquartered in Pune and rooted in practical engineering, MindLyft AI brings together dedicated teams across Artificial Intelligence, Robotics, Autonomous Drones, VR Spatial Computing, and enterprise software platforms.',
    JSON.stringify({
      highlightText: 'Every Workflow Forward',
      primaryButtonText: 'Discover Our Journey',
      primaryButtonLink: '/portfolio',
      secondaryButtonText: 'Meet Leadership',
      secondaryButtonLink: '/team',
      alignment: 'center',
      bgType: 'default',
    }),
    3,
    1
  );

  insertSection.run(
    homeId,
    'home-trusted-partners',
    'image_gallery',
    'Trusted by Industry Leaders',
    'Trusted Partners',
    'Powering Innovation for Companies Worldwide',
    JSON.stringify({
      alignment: 'center',
      bgType: 'default',
    }),
    4,
    1
  );

  insertSection.run(
    homeId,
    'home-why-choose',
    'statistics',
    'What Makes MindLyft AI',
    'Why Choose MindLyft AI',
    'Engineered from first principles to unite intelligent automation, robotics R&D, and measurable enterprise delivery.',
    JSON.stringify({
      highlightText: 'Different?',
      differentiators: [
        {
          number: '01',
          title: 'Technology Leadership',
          desc: 'Full-spectrum capabilities uniting applied AI, software architecture, robotics, and UAV systems under one roof.',
        },
        {
          number: '02',
          title: 'Innovation-Driven Approach',
          desc: 'Dedicated R&D and rapid prototyping labs verify ambitious ideas early before committing enterprise resources.',
        },
        {
          number: '03',
          title: 'Business-First Thinking',
          desc: 'Every model, product, and automation workflow is engineered for operational clarity and measurable business value.',
        },
        {
          number: '04',
          title: 'Collaborative Development',
          desc: 'Transparent co-creation alongside your domain teams from architecture discovery through long-term deployment.',
        },
      ],
      alignment: 'center',
      bgType: 'default',
    }),
    5,
    1
  );

  insertSection.run(
    homeId,
    'home-testimonials',
    'testimonials',
    'Real Experiences.',
    'Client Testimonials',
    'Hover over any partner review card to flip it open and watch an AI-generated talking executive video testimonial.',
    JSON.stringify({
      highlightText: 'Real Impact.',
      reviews: [
        {
          id: 'prakior-solutions',
          name: 'Kartikey Vyas',
          role: 'Founder',
          company: 'Prakior Solutions',
          initials: 'KV',
          outcomeHighlight: 'AI Support Transformation',
          quote:
            "MindLyft AI didn't just implement a solution—they transformed our entire customer support operation. The AI chatbot handles complex queries with remarkable accuracy, and our team can now focus on high-value interactions.",
        },
        {
          id: 'devionx-tech',
          name: 'Ajay Bade',
          role: 'Founder',
          company: 'DevionX Technologies',
          initials: 'AB',
          outcomeHighlight: 'SLMs & Workflow Efficiency',
          quote:
            'MindLyft AI expertise in Small Language Models and automation helped us deliver next-generation AI solutions with significantly higher efficiency and lower operational costs. Their strategic approach transformed our workflow capabilities.',
        },
        {
          id: 'derma-space',
          name: 'Dr. Poonam Patil',
          role: 'Founder',
          company: 'Dermaspace Clinic',
          initials: 'DPP',
          outcomeHighlight: 'No-Shows Dropped 25% → 5%',
          quote:
            'The voice agent system has revolutionized our patient scheduling. No-shows dropped from 25% to 5%, and our staff can finally focus on what matters—patient care.',
        },
        {
          id: 'clevrr-ai',
          name: 'Raghav Mishra',
          role: 'Co-Founder',
          company: 'Clevrr AI',
          initials: 'RM',
          outcomeHighlight: '24/7 AI Customer Support',
          quote:
            "Partnering with MindLyft AI has been one of the best decisions for our business. They've helped us outsource various AI services, including a powerful AI chatbot that now handles customer queries efficiently and around the clock. Their solutions have significantly reduced our support team's workload while improving response times and overall customer satisfaction.",
        },
        {
          id: 'vramp-automation',
          name: 'Vikramaditya Rao',
          role: 'Operations & Support Lead',
          company: 'V-Ramp Automation',
          initials: 'VR',
          outcomeHighlight: '4h → 30s Support Scale',
          quote:
            'Deploying a unified AI chatbot and voice agent connected to our product knowledge base let us handle six times more customer interactions instantly while freeing our team for high-value growth.',
        },
      ],
      alignment: 'center',
      bgType: 'default',
    }),
    7,
    1
  );

  insertSection.run(
    homeId,
    'home-faq',
    'text_content',
    'Frequently Asked',
    'FAQ · Answers & Clarity',
    'Everything you need to know about MindLyft AI platforms, automation systems, and custom enterprise deployment.',
    JSON.stringify({
      highlightText: 'Questions',
      cardTitle: 'Still have questions?',
      cardDescription: 'Speak directly with our engineering team to plan a tailored workflow walkthrough.',
      primaryButtonText: 'Schedule a Call',
      primaryButtonLink: 'collab:Schedule a Call',
      faqs: [
        {
          question: 'What types of businesses can benefit from MindLyft AI solutions?',
          answer:
            'MindLyft AI serves organizations across industries—from enterprises and SaaS teams to manufacturing, healthcare, and education. If your teams handle repetitive workflows, customer interactions, or complex operational data, our AI platforms and automation pipelines streamline execution and reduce overhead.',
        },
        {
          question: 'How long does implementation typically take?',
          answer:
            'Implementation timelines depend on scope and integration complexity. Focused workflow tools and department dashboards typically deploy in 2–4 weeks, while custom multi-agent AI architectures and full enterprise suite rollouts take 6–12 weeks with clear phased milestones.',
        },
        {
          question: 'Do I need technical expertise to use your platforms?',
          answer:
            'No technical expertise is required. We design intuitive, role-ready software interfaces across EMELLOS, HRMS, CRMS, and ERP, backed by guided team onboarding, clear documentation, and responsive support.',
        },
        {
          question: 'How do you ensure data security and privacy?',
          answer:
            'Security is built into every layer of our architecture. We apply role-based access control, encrypted data pipelines, and flexible cloud or private enterprise deployment models so your organizational and client data stays protected.',
        },
        {
          question: 'What kind of operational ROI can we expect?',
          answer:
            'Most organizations realize measurable efficiency gains within the first 3–6 months—including faster internal and customer coordination, major reductions in manual tracking, and real-time leadership visibility across departments.',
        },
        {
          question: 'Can MindLyft AI integrate with our existing systems?',
          answer:
            'Yes. Our platforms and custom automation pipelines integrate cleanly with your existing ERP, CRM, payroll, database, and communication tools via secure REST APIs and webhooks without disruptive migrations.',
        },
        {
          question: 'How do you handle AI reliability and human oversight?',
          answer:
            'We build validation guardrails, confidence thresholds, audit trails, and human-in-the-loop approval checkpoints directly into automated workflows alongside continuous monitoring so your teams retain full control.',
        },
        {
          question: 'Do you offer ongoing support and maintenance?',
          answer:
            'Yes. Every enterprise engagement includes proactive monitoring, regular software updates, model and performance optimization, and dedicated engineering support from our team in Pune.',
        },
        {
          question: 'How customizable are your products and AI workflows?',
          answer:
            'Highly customizable. Alongside our core product suite, we tailor workflows, data connectors, analytics views, and custom agentic pipelines around your exact operational requirements.',
        },
        {
          question: "What's the difference between your software suite and custom R&D engineering?",
          answer:
            'Our software suite—including EMELLOS, HRMS, CRMS, ERP, Department Monitoring, and Sales Tracker—gives organizations ready-to-deploy platforms, while our Services and R&D Labs engineer custom AI, computer vision, robotics, and UAV systems built for specialized applications.',
        },
      ],
      alignment: 'left',
      bgType: 'default',
    }),
    6,
    1
  );

  insertSection.run(
    homeId,
    'home-events',
    'events_sessions',
    'Upcoming Sessions & AI Workshops',
    'Events · Learning & Briefings',
    'Join live technical sessions, cohort orientations, and applied AI demonstrations hosted by MindLyft AI.',
    JSON.stringify({
      primaryButtonText: 'Propose Custom Session',
      primaryButtonLink: 'collab:Event / Workshop Inquiry',
      alignment: 'center',
      bgType: 'default',
    }),
    8,
    0
  );

  // --- TEAM PAGE SECTIONS ---
  const teamId = pageIds['/team'];
  insertSection.run(
    teamId,
    'team-hero',
    'hero',
    'Minds Engineering',
    'Leadership and Engineering Constellation',
    'Meet the people turning AI, robotics, and software into practical solutions.',
    JSON.stringify({
      highlightText: 'Intelligent Systems',
      primaryButtonText: 'Meet Leadership & Team',
      primaryButtonLink: '#team-leadership',
      secondaryButtonText: 'Connect With Our Team',
      secondaryButtonLink: 'collab:Team & Careers Inquiry',
      alignment: 'center',
      bgType: 'default',
    }),
    1,
    1
  );
  insertSection.run(
    teamId,
    'team-leadership',
    'team_grid',
    'Director',
    '01 · Executive Leadership',
    'Director · Software Engineer | SGI',
    JSON.stringify({
      memberGroup: 'Director',
      badgeRight: 'Director · Software Engineer | SGI',
      alignment: 'left',
      bgType: 'default',
    }),
    2,
    1
  );
  insertSection.run(
    teamId,
    'team-engineering',
    'team_grid',
    'Engineering Team Members',
    '02 · Core Engineering Specialists',
    'AI Systems · Robotics & Software',
    JSON.stringify({
      memberGroup: 'Team Members',
      badgeRight: 'AI Systems · Robotics & Software',
      alignment: 'left',
      bgType: 'default',
    }),
    3,
    1
  );
  insertSection.run(
    teamId,
    'team-contact',
    'contact',
    'Collaborate Directly With Our Leadership & Engineering Team',
    'Build With MindLyft AI',
    'Whether you are exploring custom AI workflows, autonomous robotics R&D, or joining our technical division, start a conversation with us directly.',
    JSON.stringify({
      primaryButtonText: 'Connect With Our Team',
      primaryButtonLink: 'collab:Team & Careers Inquiry',
      alignment: 'center',
      bgType: 'default',
    }),
    4,
    1
  );

  // --- PORTFOLIO PAGE SECTIONS ---
  const portfolioId = pageIds['/portfolio'];
  insertSection.run(
    portfolioId,
    'portfolio-hero',
    'hero',
    'Ideas turned into AI products',
    'MindLyft AI Portfolio Tunnel',
    'We research, prototype and launch new AI products with you, fast.',
    JSON.stringify({ alignment: 'left', bgType: 'color', bgColor: '#040614' }),
    1,
    1
  );
  insertSection.run(
    portfolioId,
    'portfolio-metrics',
    'statistics',
    'Verified Portfolio Impact',
    'Impact Metrics',
    'Enterprise, academia & public sector reach.',
    JSON.stringify({
      metrics: [
        { value: '100+', label: 'Industries Served', sublabel: 'Enterprise, academia & public sector reach' },
        { value: '50+', label: 'AI Solutions Delivered', sublabel: 'Production ML, RAG & automation systems' },
        { value: '80+', label: 'Global Clients', sublabel: 'Organisations scaling with MindLyft AI' },
      ],
      alignment: 'center',
      bgType: 'color',
      bgColor: '#040614',
    }),
    2,
    1
  );
  insertSection.run(
    portfolioId,
    'portfolio-about',
    'text_content',
    'Architecting Production AI',
    'Delivery Footprint · Case-Backed Engineering',
    'Every solution in our portfolio pairs domain-specific models and multi-agent automation with hardened enterprise infrastructure—built for measurable speed, clarity, and reliability.',
    JSON.stringify({
      highlightText: 'Across Global Industries',
      points: [
        'Agentic AI, SLMs & Private RAG',
        'Enterprise Cloud & Automation Suites',
        'Robotics, UAV & Spatial R&D',
      ],
      primaryButtonText: 'Explore Client Case Studies',
      primaryButtonLink: '/portfolio#our-clients',
      secondaryButtonText: 'Explore R&D Labs',
      secondaryButtonLink: '/rd',
      alignment: 'center',
    }),
    3,
    1
  );
  insertSection.run(
    portfolioId,
    'portfolio-pillars',
    'services_grid',
    'Three Core Pillars of',
    'What MindLyft AI Works On',
    'Every MindLyft AI initiative operates simultaneously across three connected engines: proprietary product innovation, practitioner-led AI education, and scalable enterprise engineering.',
    JSON.stringify({ highlightText: 'Applied Intelligence', alignment: 'center' }),
    4,
    1
  );
  insertSection.run(
    portfolioId,
    'portfolio-collaborations',
    'image_gallery',
    'Strategic Collaborations & Institutional Partners',
    'Institutional Ecosystem',
    'Academic, space, and public-sector research alliances.',
    JSON.stringify({ alignment: 'center' }),
    5,
    1
  );
  insertSection.run(
    portfolioId,
    'portfolio-leadership',
    'team_grid',
    'Visionaries &',
    'Leadership',
    'Meet the leadership guiding MindLyft AI across education, research, governance, and global enterprise transformation.',
    JSON.stringify({ highlightText: 'Executive Directors', alignment: 'center' }),
    6,
    1
  );
  insertSection.run(
    portfolioId,
    'portfolio-clients',
    'portfolio_grid',
    'Organisations We',
    'Our Clients · Case Studies',
    'Delivering tailored AI platforms, intelligent automation, and enterprise engineering across industries. Click any client to open its case study.',
    JSON.stringify({
      highlightText: 'Build With',
      primaryButtonText: 'Work With Us',
      primaryButtonLink: 'collab:Client Project Inquiry',
      alignment: 'center',
    }),
    7,
    1
  );

  // --- PRODUCTS PAGE SECTIONS ---
  const productsId = pageIds['/products'];
  insertSection.run(
    productsId,
    'products-hero',
    'hero',
    'Intelligent products.',
    'MindLyft AI Enterprise Suite',
    'We design and build AI products, deliver solutions shaped around your industry, and run the IT services behind them.',
    JSON.stringify({
      highlightText: 'Built for your industry.',
      primaryButtonText: 'Browse Platforms',
      primaryButtonLink: '#products-showcase',
      secondaryButtonText: 'Book a Consultation',
      secondaryButtonLink: 'collab:Product Suite Consultation',
      alignment: 'center',
    }),
    1,
    1
  );
  insertSection.run(
    productsId,
    'products-suite-context',
    'text_content',
    'Why Teams Consolidate Operations on MindLyft AI',
    'Suite Context & Architecture',
    'Growing organizations often accumulate disconnected spreadsheets, chat approvals, and siloed trackers across HR, sales, procurement, and team operations.',
    JSON.stringify({
      secondaryText:
        'Our modular platforms share one consistent architecture so records, approvals, and executive telemetry stay synchronized across every department from day one.',
      capabilities: [
        { num: '01', title: 'Structured Team Workflows', desc: 'Turn informal messages into trackable queues with automated routing, clear ownership, and SLA tracking.' },
        { num: '02', title: 'Workforce & Resource Sync', desc: 'Reconcile attendance, payroll inputs, purchase orders, and multi-branch stock automatically.' },
        { num: '03', title: 'Pipeline & Unit Telemetry', desc: 'Monitor inbound leads, departmental delivery pace, and weighted revenue forecasts without spreadsheets.' },
        { num: '04', title: 'Enterprise Security & Trial', desc: 'Every platform ships with role-gated permissions, TLS encryption, and a full 10-day free trial.' },
      ],
      alignment: 'left',
    }),
    2,
    1
  );
  insertSection.run(
    productsId,
    'products-showcase',
    'product_cards',
    'Explore Our Enterprise Products',
    'Platform Lineup',
    'Inspect core workflows for each platform below or launch a 10-day free trial.',
    JSON.stringify({ alignment: 'left' }),
    3,
    1
  );

  // --- SERVICES PAGE SECTIONS ---
  const servicesId = pageIds['/services'];
  insertSection.run(
    servicesId,
    'services-hero',
    'hero',
    'Websites that work as hard as you do',
    'AI & Engineering Services',
    'Fast, secure and responsive websites, mobile apps, cloud, and practical AI built to convert.',
    JSON.stringify({
      primaryButtonText: 'Talk to Us',
      primaryButtonLink: 'collab:AI & Engineering Services',
      alignment: 'left',
    }),
    1,
    1
  );
  insertSection.run(
    servicesId,
    'services-showcase',
    'services_grid',
    'Enterprise AI & Engineering Services',
    'Service Capabilities',
    'Explore all twelve specialized practices across strategy, autonomous agents, private models, data engineering, and software delivery.',
    JSON.stringify({ alignment: 'center' }),
    2,
    1
  );
  insertSection.run(
    servicesId,
    'services-delivery',
    'image_text',
    'Every engagement follows a disciplined engineering pattern for reliability and scale.',
    'Delivery Lifecycle',
    'Four structured stages take your organization from initial readiness audit to governed production AI without operational guesswork.',
    JSON.stringify({ alignment: 'center' }),
    3,
    1
  );
  insertSection.run(
    servicesId,
    'services-cta',
    'cta',
    'Ready to Put AI to Work',
    'Engineering Consultation',
    'Connect with our engineering team in Pune to scope an AI strategy audit, custom agent workflow, or dedicated development squad.',
    JSON.stringify({
      highlightText: 'Inside Your Organization?',
      primaryButtonText: 'Schedule a Consultation',
      primaryButtonLink: 'collab:Engineering Service Consultation',
      secondaryButtonText: 'Explore Product Suite',
      secondaryButtonLink: '/products',
      alignment: 'center',
    }),
    4,
    1
  );

  // --- R&D PAGE SECTIONS ---
  const rdId = pageIds['/rd'];
  insertSection.run(
    rdId,
    'rd-hero',
    'hero',
    'MindLyft R&D Innovation Labs',
    'Research and Development Showcase',
    'Seven multidisciplinary divisions turning applied AI, robotics, drones, and spatial computing research into deployed production systems.',
    JSON.stringify({
      alignment: 'left',
    }),
    1,
    1
  );
  insertSection.run(
    rdId,
    'rd-departments',
    'image_text',
    'MindLyft R&D Labs',
    'All Research and Development Labs',
    'Seven dedicated engineering and applied intelligence divisions turning research into production technology.',
    JSON.stringify({ alignment: 'left' }),
    2,
    1
  );

  // --- LEGAL PAGES SECTIONS ---
  insertSection.run(
    pageIds['/privacy'],
    'legal-privacy',
    'text_content',
    'Privacy Policy',
    'Effective 2026 · MindLyft AI',
    'How MindLyft AI collects, processes, and safeguards your data.',
    JSON.stringify({
      legalSections: [
        {
          heading: 'Information We Collect',
          body: 'When you register an account or submit a collaboration inquiry, MindLyft AI collects the contact details you voluntarily provide—including your name, email address, mobile number, organisation, and project notes.',
        },
        {
          heading: 'How We Use Your Information',
          body: 'We use your account and inquiry data strictly to authenticate portal sessions, respond to project requests, coordinate product early-access communications, and improve platform reliability.',
        },
        {
          heading: 'Data Security',
          body: 'Account passwords are stored using salted cryptographic hashing and verified exclusively on our servers. We never sell or rent user data to third parties.',
        },
      ],
    }),
    1,
    1
  );

  insertSection.run(
    pageIds['/terms'],
    'legal-terms',
    'text_content',
    'Terms & Conditions',
    'Effective 2026 · MindLyft AI',
    'Terms governing access to MindLyft AI digital services and platforms.',
    JSON.stringify({
      legalSections: [
        {
          heading: 'Use of Website & Services',
          body: 'By accessing the MindLyft AI website, product previews, or portal, you agree to use all resources lawfully and refrain from automated abuse or unauthorized access attempts.',
        },
        {
          heading: 'Upcoming Products & Roadmap',
          body: 'Products labelled Coming Soon—including EMELLOS, HRMS, CRMS, ERP, Department Monitoring System, and Sales Tracker—are showcased for informational preview and early-access inquiries.',
        },
        {
          heading: 'Intellectual Property',
          body: 'All MindLyft AI trademarks, interface designs, research descriptions, and visual materials remain the intellectual property of MindLyft AI.',
        },
      ],
    }),
    1,
    1
  );

  insertSection.run(
    pageIds['/cookies'],
    'legal-cookies',
    'text_content',
    'Cookie Policy',
    'Effective 2026 · MindLyft AI',
    'Cookie and minimal browser storage practices.',
    JSON.stringify({
      legalSections: [
        {
          heading: 'Minimal Session Architecture',
          body: 'MindLyft AI minimizes browser storage. Authenticated sessions rely on verified authorization headers and secure session cookies rather than invasive third-party tracking cookies.',
        },
        {
          heading: 'Essential Technical Operation',
          body: 'Only strictly necessary browser capabilities required to render interactive 3D scenes, accessibility preferences (such as reduced-motion detection), and form submissions are used.',
        },
      ],
    }),
    1,
    1
  );

  // Publish snapshots for all seeded pages
  for (const pId of Object.values(pageIds)) {
    publishPageSnapshot(pId, undefined);
  }

  // 7. Seed Portfolio Projects (10 Client Case Studies)
  const insertPortfolio = db.prepare(
    `INSERT INTO portfolio_projects (slug, title, category, summary, description, image, logo, tech_tags_json, project_link, metrics_json, is_featured, status, display_order)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'published', ?)`
  );

  const clientCases = [
    {
      slug: 'clevrr-ai',
      index: '01',
      title: 'Clevrr AI',
      category: 'AI & Automation',
      logo: '/assets/clients/clevrr-ai.png',
      image: '/src/assets/images/case_clevrr_ai_1796293390092.jpg',
      headline: 'Autonomous Multi-Agent Enterprise Onboarding & Ops Copilot',
      summary: 'Replaced manual enterprise onboarding checklists and scattered knowledge lookups with a stateful multi-agent workflow engine.',
      tags: ['Multi-Agent Router', 'Private RAG', 'CRM Webhooks', 'Audit Telemetry'],
      metrics: {
        impactMetric: '-60%',
        impactLabel: 'Onboarding Latency',
        timeline: '8 Weeks · Multi-Agent Core',
        engagementType: 'Agentic AI & Knowledge Automation',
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
          { title: 'Stateful Multi-Agent Router', detail: 'Coordinates specialized onboarding, policy-check, and provisioning agents cleanly.' },
          { title: 'Citation-Backed Private RAG', detail: 'Answers complex compliance and integration queries with exact source references.' },
          { title: 'CRM & Ticketing Sync', detail: 'Updates account status, SLA timers, and owner handoffs automatically in real time.' },
          { title: 'Deterministic Audit Logs', detail: 'Records policy-verified sign-off evidence for every automated onboarding action.' },
        ],
        beforeAfter: [
          { metric: 'Enterprise Go-Live Time', before: '5–7 Days', after: 'Under 24 Hours' },
          { metric: 'Concurrent Account Capacity', before: '1x Baseline', after: '3.2x Throughput' },
          { metric: 'Policy Verification Traceability', before: 'Manual Spreadsheets', after: '99.4% Automated Audit' },
        ],
        executionSteps: [
          { step: '01', title: 'Handoff Bottleneck Mapping', detail: 'Audited 14 onboarding stages and isolated repetitive manual configuration checks.' },
          { step: '02', title: 'Stateful Multi-Agent Pipeline', detail: 'Built specialized verification and citation-backed retrieval agents with guardrails.' },
          { step: '03', title: 'Human Sign-Off & Telemetry', detail: 'Connected SLA alerts and executive audit consoles for regulated enterprise deployments.' },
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
    },
    {
      slug: 'devionx-technologies',
      index: '02',
      title: 'Devionx Technologies',
      category: 'Technology Engineering',
      logo: '/assets/clients/devionx-technologies.png',
      image: '/src/assets/images/devionx_sdlc_automation_1796468466256.jpg',
      headline: 'AI-Powered SDLC Modernization with Custom SLMs & CI/CD Automation',
      summary: 'Streamlined software engineering, code optimization, automated documentation, and CI/CD pipelines using task-specific Small Language Models.',
      tags: ['Task-Specific SLMs', 'Automated Code Review', 'CI/CD Orchestration', 'Auto-Documentation'],
      metrics: {
        impactMetric: '24h → 2h',
        impactLabel: 'Feature Cycle Time',
        timeline: '8 Weeks · SDLC AI Automation',
        engagementType: 'Custom SLMs & CI/CD Orchestration',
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
          { title: 'Engineering-Tuned SLMs', detail: 'Low-latency models tailored for code generation, refactoring, and pattern consistency.' },
          { title: 'Automated Code & PR Reviews', detail: 'Pre-screens pull requests for regressions, edge cases, and architectural standards.' },
          { title: 'Live Technical Documentation', detail: 'Generates and updates API specs and module documentation directly alongside commits.' },
          { title: 'Intelligent CI/CD Pipelines', detail: 'Automates testing gates and release orchestration with minimal manual intervention.' },
        ],
        beforeAfter: [
          { metric: 'Feature Processing Time', before: '24 Hours', after: '2 Hours' },
          { metric: 'Engineering Accuracy', before: '85% Baseline', after: '99.5% Verified' },
          { metric: 'Monthly Operational Cost', before: '$50,000 / mo', after: '$15,000 / mo' },
        ],
        executionSteps: [
          { step: '01', title: 'SDLC Friction Audit', detail: 'Identified repetitive boilerplate, manual PR review queues, and fragmented deployment triggers across active repositories.' },
          { step: '02', title: 'Engineering SLM Deployment', detail: 'Deployed compact language models tuned for DevionX coding conventions, automated PR feedback, and live documentation synthesis.' },
          { step: '03', title: 'Automated CI/CD Orchestration', detail: 'Integrated automated testing gates and zero-touch release pipelines so engineers focus on core architecture.' },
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
    },
    {
      slug: 'colega-a',
      index: '03',
      title: 'Colega A',
      category: 'Enterprise Solutions',
      logo: '/assets/clients/colega-a.png',
      image: '/src/assets/images/case_enterprise_grid_1796293392150.jpg',
      headline: 'Unified Enterprise Knowledge Assistant & Cross-Team Search Core',
      summary: 'Consolidated fragmented SOPs, policy handbooks, and ERP records behind a single role-scoped RAG assistant.',
      tags: ['Hybrid Vector Search', 'Role-Based ACL Sync', 'Citation Grounding', 'Enterprise SSO'],
      metrics: {
        impactMetric: '74%',
        impactLabel: 'Faster Query Resolution',
        timeline: '6 Weeks · Enterprise RAG',
        engagementType: 'Private Knowledge AI & SSO',
        challenge: 'Department leads and new hires spent dozens of minutes searching shared folders, internal wikis, and long email threads for authoritative operational answers.',
        challengePoints: [
          'Critical SOPs scattered across cloud drives, ERP exports, and email threads',
          '20+ minutes lost per operational lookup across HR, finance, and delivery teams',
          'Permission silos preventing safe unified search across confidential documents',
          'New team members relying heavily on senior leads for routine policy questions',
        ],
        architectureSummary: 'Built a permission-aware Retrieval-Augmented Generation workspace syncing live organizational drives with exact paragraph citations and sub-second hybrid search.',
        solutionFeatures: [
          { title: 'ACL-Enforced Hybrid Search', detail: 'Respects department permissions automatically on every query and user role.' },
          { title: 'Paragraph-Level Citations', detail: 'Links every answer straight back to the verified internal policy document.' },
          { title: 'Live Drive & ERP Sync', detail: 'Continuously re-indexes updated SOPs without stale cache drift.' },
          { title: 'Knowledge Gap Telemetry', detail: 'Highlights unanswered internal queries so ops teams fill missing docs fast.' },
        ],
        beforeAfter: [
          { metric: 'Internal Policy Lookup', before: '20+ Minutes Searching', after: 'Under 8 Seconds' },
          { metric: 'Answer Verifiability', before: 'Unverified Tribal Knowledge', after: '100% Source-Cited' },
          { metric: 'Weekly Lead Time Reclaimed', before: 'Manual Thread Triage', after: '12+ hrs Saved / Lead' },
        ],
        executionSteps: [
          { step: '01', title: 'Drive & ERP Knowledge Sync', detail: 'Connected SharePoint, cloud drives, and policy repositories while preserving access boundaries.' },
          { step: '02', title: 'Citation-First Answer Engine', detail: 'Enforced direct document-paragraph linking on every synthesized response.' },
          { step: '03', title: 'Department Rollout', detail: 'Launched across HR, finance, and operations with query gap analytics.' },
        ],
        outcomes: [
          { metric: '74%', label: 'Faster Answers', detail: 'Internal operational questions resolved in under 8 seconds.' },
          { metric: '100%', label: 'Source-Cited Outputs', detail: 'Every claim backed by verifiable internal documents.' },
          { metric: '12+ hrs', label: 'Saved Weekly / Lead', detail: 'Returned to strategic operations instead of folder digging.' },
        ],
        clientQuote: {
          quote: 'Our teams went from digging through folders for twenty minutes to receiving instant, source-cited answers they can trust immediately.',
          author: 'Enterprise Operations Lead',
          role: 'Colega A',
        },
      },
    },
    {
      slug: 'stelloworks',
      index: '04',
      title: 'Stelloworks',
      category: 'Digital Systems',
      logo: '/assets/clients/stelloworks.png',
      image: '/src/assets/images/delivery_audit_radar_1796290685645.jpg',
      headline: 'Distributed Sprint Intelligence & Automated Delivery Briefing Hub',
      summary: 'Eliminated cross-timezone handoff delays by turning raw specs, PR activity, and QA notes into live operational digests.',
      tags: ['Workspace Connectors', 'Compact Domain LLM', 'Blocker Detection', 'Daily Digest Engine'],
      metrics: {
        impactMetric: '2.8x',
        impactLabel: 'Cross-Team Velocity',
        timeline: '7 Weeks · Delivery Intelligence',
        engagementType: 'Custom AI & Workspace Sync',
        challenge: 'Distributed engineering and design squads struggled with context loss between client requirements, sprint changes, and QA sign-off notes.',
        challengePoints: [
          'Timezone gaps causing 12–24 hour wait loops for sprint dependency updates',
          'Fragmented status spread across issue trackers, QA sheets, and chat threads',
          'Hours spent preparing manual weekly client and leadership status decks',
          'Late visibility into unresolved QA blockers prior to milestone reviews',
        ],
        architectureSummary: 'Engineered an automated delivery briefing system that indexes sprint threads, highlights unresolved blockers early, and delivers crisp daily status digests across squads.',
        solutionFeatures: [
          { title: 'Cross-Tool Signal Sync', detail: 'Aggregates issue trackers, repository activity, and QA notes automatically.' },
          { title: 'Early Blocker Detection', detail: 'Flags stalled dependencies and scope changes ahead of morning standups.' },
          { title: 'Role-Tailored Daily Digests', detail: 'Prepares concise technical and executive milestone readiness summaries.' },
          { title: 'Zero-Slide Client Updates', detail: 'Replaces manual deck formatting with verified live sprint snapshots.' },
        ],
        beforeAfter: [
          { metric: 'Spec-to-Build Handoff', before: '12–24 hr Async Lag', after: '2.8x Faster Velocity' },
          { metric: 'Weekly Status Meetings', before: 'Heavy Sync Overhead', after: '-48% Call Load' },
          { metric: 'Team Workflow Adoption', before: 'Scattered Trackers', after: '98% Daily Usage' },
        ],
        executionSteps: [
          { step: '01', title: 'Signal & Spec Normalization', detail: 'Unified project requirement docs, issue trackers, and QA logs.' },
          { step: '02', title: 'Automated Blocker Routing', detail: 'Flagged dependency bottlenecks before morning standups across regions.' },
          { step: '03', title: 'Executive Delivery Briefs', detail: 'Generated structured milestone readiness reports without manual slide prep.' },
        ],
        outcomes: [
          { metric: '2.8x', label: 'Handoff Speed', detail: 'Faster progression from specification to verified production build.' },
          { metric: '-48%', label: 'Status Meetings', detail: 'Replaced repetitive sync calls with live operational clarity.' },
          { metric: '98%', label: 'Daily Team Adoption', detail: 'Embedded smoothly into everyday product workflows.' },
        ],
        clientQuote: {
          quote: 'MindLyft AI bridged strategy and execution effortlessly, giving our distributed teams live clarity every single hour.',
          author: 'Meera Nair',
          role: 'Managing Director, Stelloworks',
        },
      },
    },
    {
      slug: 'ez',
      index: '05',
      title: 'EZ',
      category: 'Software & Commerce',
      logo: '/assets/clients/ez.png',
      image: '/src/assets/images/delivery_architecture_grid_1796290685626.jpg',
      headline: '24/7 Omnichannel Conversational Commerce & Order Concierge',
      summary: 'Turned after-hours buyer questions on web and WhatsApp into guided catalog discovery and instant checkout orders.',
      tags: ['WhatsApp Business AI', 'Live SKU Search', 'Inventory API Sync', 'Automated Checkout'],
      metrics: {
        impactMetric: '+42%',
        impactLabel: 'Lead-to-Order Lift',
        timeline: '5 Weeks · Conversational Commerce',
        engagementType: 'WhatsApp & Web AI Agent',
        challenge: 'High inbound buyer inquiries outside office hours went unanswered until the next morning, causing cart abandonment and lost wholesale conversions.',
        challengePoints: [
          'Unanswered evening and weekend product queries on web chat and WhatsApp',
          'Manual stock and bulk pricing checks delaying buyer purchase intent',
          'High cart drop-off when shoppers waited hours for compatibility answers',
          'Disconnected lead capture between messaging apps and backend CRM',
        ],
        architectureSummary: 'Deployed an omnichannel conversational commerce assistant synced with live SKU inventory, pricing rules, and instant checkout links across web and WhatsApp.',
        solutionFeatures: [
          { title: 'Live SKU & Stock Concierge', detail: 'Answers variant specs, availability, and wholesale tier pricing instantly.' },
          { title: 'WhatsApp & Web Checkout Links', detail: 'Generates pre-filled cart links inside the conversation to close orders fast.' },
          { title: '24/7 Guided Discovery', detail: 'Qualifies buyer needs and narrows down matching catalog SKUs automatically.' },
          { title: 'Direct CRM Lead Attribution', detail: 'Hands high-value bulk inquiries to account reps with complete context.' },
        ],
        beforeAfter: [
          { metric: 'First Buyer Response', before: 'Next-Morning Delays', after: '<12 Seconds 24/7' },
          { metric: 'Inquiry-to-Order Rate', before: 'Baseline Funnel', after: '+42% Conversion Lift' },
          { metric: 'After-Hours Lead Capture', before: 'Frequent Drop-Offs', after: '100% CRM Logged' },
        ],
        executionSteps: [
          { step: '01', title: 'Catalog & Pricing Indexing', detail: 'Structured product variants, bulk tiers, and shipping SLAs for instant lookup.' },
          { step: '02', title: '24/7 Guided Buyer Agent', detail: 'Automated product comparisons, stock availability checks, and cart links.' },
          { step: '03', title: 'CRM Lead Attribution', detail: 'Synced high-value enterprise inquiries directly to account managers.' },
        ],
        outcomes: [
          { metric: '+42%', label: 'Order Conversion', detail: 'Higher checkout completion across mobile and WhatsApp channels.' },
          { metric: '<12s', label: 'First Response Time', detail: 'Instant 24/7 stock and specification answers.' },
          { metric: '100%', label: 'CRM Lead Capture', detail: 'Zero missed inbound inquiries after business hours.' },
        ],
        clientQuote: {
          quote: 'Buyers now get instant answers and accurate stock checks at midnight, turning passive inquiries directly into confirmed orders.',
          author: 'Commerce Product Team',
          role: 'EZ',
        },
      },
    },
    {
      slug: 'orna-fine-jewels',
      index: '06',
      title: 'Orna Fine Jewels',
      category: 'Luxury Jewellery & Retail',
      logo: '/assets/clients/jewellery-client.png',
      image: '/src/assets/images/case_enterprise_grid_1796293392150.jpg',
      headline: 'Bespoke Visual Jewellery Concierge & VIP Showroom Booking Suite',
      summary: 'Connected bridal & bespoke buyers with visual catalog recommendations and personalized private showroom consultations.',
      tags: ['Visual Collection Matching', 'WhatsApp VIP Concierge', 'Vault Stock Sync', 'Appointment CRM'],
      metrics: {
        impactMetric: '+48%',
        impactLabel: 'Private Consultations',
        timeline: '6 Weeks · Luxury Clienteling AI',
        engagementType: 'Visual Concierge & WhatsApp CRM',
        challenge: 'Prospective bridal and fine-jewellery clients often browsed passively online without an effortless way to match design motifs, check custom lead times, or reserve private stylist sessions.',
        challengePoints: [
          'High-intent bridal shoppers leaving static galleries without booking appointments',
          'Manual back-and-forth over custom craftsmanship timelines and vault availability',
          'Boutique stylists lacking advance preference context prior to private visits',
          'Fragmented follow-up between digital catalog inquiries and showroom advisors',
        ],
        architectureSummary: 'Created a high-touch digital clienteling assistant integrating curated visual piece matching with automated showroom booking and stylist prep briefs.',
        solutionFeatures: [
          { title: 'Visual Motif Matching', detail: 'Pairs bridal aesthetics and gemstone cuts with curated heritage pieces.' },
          { title: 'VIP WhatsApp Clienteling', detail: 'Shares lookbook previews and answers custom order lead times gracefully.' },
          { title: 'Private Showroom Scheduling', detail: 'Books boutique advisor slots aligned with real-time vault availability.' },
          { title: 'Advisor Tray Briefings', detail: 'Delivers shortlisted pieces and preferences to stylists before client arrival.' },
        ],
        beforeAfter: [
          { metric: 'Showroom Consultation Rate', before: 'Passive Web Browsing', after: '+48% VIP Bookings' },
          { metric: 'Piece Shortlisting Time', before: 'Days of Messaging', after: '3x Faster Discovery' },
          { metric: 'Boutique CRM Continuity', before: 'Disconnected Notes', after: '99% Preference Sync' },
        ],
        executionSteps: [
          { step: '01', title: 'Heritage Catalog Structuring', detail: 'Indexed motifs, gemstone cuts, metalwork styles, and customization timelines.' },
          { step: '02', title: 'VIP WhatsApp Concierge', detail: 'Provided instant collection previews and direct stylist appointment scheduling.' },
          { step: '03', title: 'Showroom Tray Briefings', detail: 'Delivered client preference profiles to boutique advisors prior to arrival.' },
        ],
        outcomes: [
          { metric: '+48%', label: 'Showroom Bookings', detail: 'Stronger digital-to-boutique consultation conversion.' },
          { metric: '3x', label: 'Faster Style Shortlisting', detail: 'Buyers narrow down bespoke options within minutes.' },
          { metric: '99%', label: 'Advisor Continuity', detail: 'Every preference captured seamlessly in boutique CRM.' },
        ],
        clientQuote: {
          quote: 'MindLyft AI brought digital precision to our bespoke jewellery consultations while preserving the personal exclusivity our clients expect.',
          author: 'Retail & Clienteling Leadership',
          role: 'Orna Fine Jewels',
        },
      },
    },
    {
      slug: 'v-ramp-automation',
      index: '07',
      title: 'V-Ramp Automation',
      category: 'Industrial Automation',
      logo: '/assets/clients/v-ramp-automation.png',
      image: '/src/assets/images/vramp_support_ecosystem_1796468465313.jpg',
      headline: 'Centralized Omnichannel AI Support & Voice Agent Ecosystem',
      summary: 'Handled 6x more customer interactions across web, WhatsApp, email, and phone calls while eliminating 4-hour support delays.',
      tags: ['AI Support Chatbot', 'Natural AI Voice Agent', 'Live Product KB Sync', 'Human Escalation Flows'],
      metrics: {
        impactMetric: '4h → 30s',
        impactLabel: 'Response Speed',
        timeline: '6 Weeks · Omnichannel AI Support',
        engagementType: 'AI Chatbot & Voice Agent Ecosystem',
        challenge: 'VRAMP Automations experienced a surge of ~500 daily inquiries across website, WhatsApp, email, and phone calls covering specifications, quotations, warranties, and installation guidance—causing 4-hour average response delays and 72% CSAT.',
        challengePoints: [
          'Growing ~500 daily support inquiries across web, WhatsApp, email, and phone lines',
          '4-hour average customer response delays on specifications, warranties, and quotes',
          'Limited after-hours coverage causing missed dealer and buyer opportunities',
          'Heavy manual ticket volume capping customer satisfaction at 72%',
        ],
        architectureSummary: 'Engineered a centralized AI customer support ecosystem unifying an intelligent multi-channel chatbot, a natural conversational AI voice agent for calls, real-time retrieval over VRAMP’s internal technical documentation, and seamless human escalation.',
        solutionFeatures: [
          { title: 'Multi-Channel AI Chatbot', detail: 'Resolves spec, quotation, and warranty queries instantly on website and messaging.' },
          { title: 'Natural AI Voice Agent', detail: 'Handles live inbound customer and dealer phone calls 24/7 with human-like clarity.' },
          { title: 'Live Product KB Sync', detail: 'Pulls verified answers straight from internal technical manuals and spec sheets.' },
          { title: 'Seamless Human Escalation', detail: 'Transfers complex custom engineering requests to specialists with full context.' },
        ],
        beforeAfter: [
          { metric: 'Average Response Time', before: '4 Hours', after: '30 Seconds' },
          { metric: 'Customer Satisfaction (CSAT)', before: '72% Baseline', after: '94% Rating' },
          { metric: 'Daily Manual Tickets', before: '500 / day', after: '75 / day (6x Scale)' },
        ],
        executionSteps: [
          { step: '01', title: 'Technical KB & Inquiry Mapping', detail: 'Indexed product specifications, warranty terms, installation guides, and quotation workflows into a live retrieval core.' },
          { step: '02', title: 'AI Chatbot & Voice Agent Launch', detail: 'Deployed instant multi-channel web/WhatsApp chat alongside natural AI phone agents with 24/7 availability.' },
          { step: '03', title: 'Seamless Human Hand-Off', detail: 'Routed complex engineering and custom quote requests directly to specialists with full conversation context.' },
        ],
        outcomes: [
          { metric: '4h → 30s', label: 'Response Speed', detail: 'Cut multi-channel support wait times from 4 hours down to 30 seconds.' },
          { metric: '72% → 94%', label: 'Customer Satisfaction', detail: 'Instant, accurate technical responses raised CSAT by 22 points.' },
          { metric: '500 → 75', label: 'Daily Manual Tickets', detail: 'Reduced daily manual ticket load by 85% while unlocking 6x interaction capacity.' },
        ],
        clientQuote: {
          quote: 'Deploying a unified AI chatbot and voice agent connected to our product knowledge base let us handle six times more customer interactions instantly while freeing our team for high-value growth.',
          author: 'Vikramaditya Rao',
          role: 'Operations & Support Leadership, V-Ramp Automation',
        },
      },
    },
    {
      slug: 'rovel-drives',
      index: '08',
      title: 'Rovel Drives',
      category: 'Mobility & Drives',
      logo: '/assets/clients/rovel-drives.png',
      image: '/src/assets/images/case_rovel_drives_1796293391114.jpg',
      headline: 'Predictive Drivetrain Telemetry & Service Dispatch AI',
      summary: 'Connected live motor controller telemetry with early thermal/wear anomaly alerts and automated dealer service workflows.',
      tags: ['Time-Series Anomaly ML', 'Thermal Drift Alerts', 'Dealer Diagnostic Copilot', 'Fleet APIs'],
      metrics: {
        impactMetric: '-44%',
        impactLabel: 'Maintenance Overheads',
        timeline: '9 Weeks · Fleet Telemetry AI',
        engagementType: 'Predictive IoT & Service Automation',
        challenge: 'Electric drive assemblies operating across varied field conditions lacked early-warning diagnostics for thermal spikes and bearing wear, leading to reactive service calls.',
        challengePoints: [
          'Unpredictable thermal spikes and bearing fatigue discovered only after downtime',
          'Reactive emergency service dispatches inflating dealer maintenance expenses',
          'Fragmented controller logs slowing root-cause triage for field technicians',
          'No fleet-wide baseline comparing torque vs. temperature profiles over time',
        ],
        architectureSummary: 'Built an automated telemetry diagnostics pipeline that models baseline torque/thermal profiles, predicts component wear days in advance, and generates ready-to-act service briefs.',
        solutionFeatures: [
          { title: 'Time-Series Telemetry Stream', detail: 'Ingests live RPM, current draw, torque load, and thermal sensor curves safely.' },
          { title: '7-Day Early Wear Forecasting', detail: 'Detects subtle bearing and thermal drift patterns well before failure thresholds.' },
          { title: 'Dealer Diagnostic Copilot', detail: 'Auto-prepares service checklists and spare part dispatches for technicians.' },
          { title: 'Fleet Health Console', detail: 'Surfaces unit-by-unit reliability trends across commercial mobility deployments.' },
        ],
        beforeAfter: [
          { metric: 'Unplanned Service Cost', before: 'Reactive Breakdowns', after: '-44% Maintenance Spend' },
          { metric: 'Anomaly Detection Lead', before: 'Post-Fault Triage', after: '7 Days Early Warning' },
          { metric: 'Fleet Telemetry Visibility', before: 'Manual Log Pulls', after: '100% Live Diagnostics' },
        ],
        executionSteps: [
          { step: '01', title: 'Controller Telemetry Ingestion', detail: 'Streamed RPM, current draw, and thermal data securely from deployed drive fleets.' },
          { step: '02', title: 'Early Anomaly Forecasting', detail: 'Trained drift models surfacing bearing and thermal warnings days ahead of thresholds.' },
          { step: '03', title: 'Dealer Service Copilot', detail: 'Auto-generated troubleshooting checklists and part dispatches for field technicians.' },
        ],
        outcomes: [
          { metric: '-44%', label: 'Unplanned Service Cost', detail: 'Shifted maintenance from emergency breakdowns to planned service.' },
          { metric: '7 Days', label: 'Early Warning Lead', detail: 'Surfaced thermal anomalies well ahead of hardware strain.' },
          { metric: '100%', label: 'Fleet Telemetry Clarity', detail: 'Live health diagnostics across deployed drive assemblies.' },
        ],
        clientQuote: {
          quote: 'Predictive thermal and torque intelligence across our deployed drives gave our engineering and dealer service teams clarity we never had before.',
          author: 'Drivetrain Systems Lead',
          role: 'Rovel Drives',
        },
      },
    },
    {
      slug: 'prakior',
      index: '09',
      title: 'Prakior',
      category: 'Growth & Operations',
      logo: '/assets/clients/prakior.png',
      image: '/src/assets/images/delivery_engineering_core_1796290687508.jpg',
      headline: 'Automated Lead Routing, Sales Intelligence & Revenue Forecasting',
      summary: 'Unified inbound campaign capture, SLA follow-up reminders, and AI-assisted quarterly pipeline forecasting.',
      tags: ['Lead Qualification AI', 'Round-Robin Assignment', 'Follow-Up SLA Alerts', 'Pipeline Forecasting'],
      metrics: {
        impactMetric: '+56%',
        impactLabel: 'Pipeline Velocity',
        timeline: '6 Weeks · Revenue Intelligence',
        engagementType: 'CRMS & Sales Automation',
        challenge: 'Rapid commercial expansion left inbound leads spread across spreadsheets and ad forms, slowing rep follow-up speed and hiding real deal-stage momentum.',
        challengePoints: [
          'Inbound campaign and referral leads trapped in disconnected spreadsheets',
          'Slow manual lead assignment causing cold follow-ups on hot commercial accounts',
          'Missed follow-up windows without automated SLA reminders or escalation',
          'Unreliable weekly revenue forecasts built from manual rep guesses',
        ],
        architectureSummary: 'Deployed MindLyft CRMS pipelines with automatic lead scoring, instant rep routing, missed follow-up escalations, and real-time forecast dashboards.',
        solutionFeatures: [
          { title: 'Unified Multi-Channel Capture', detail: 'Consolidates website forms, ads, and partner referrals into one live schema.' },
          { title: 'Priority Load-Balanced Routing', detail: 'Assigns high-intent inquiries instantly to available sales representatives.' },
          { title: 'Automated Follow-Up SLAs', detail: 'Triggers reminders and missed-touch alerts before momentum cools down.' },
          { title: 'AI Revenue Forecasting', detail: 'Predicts stage conversion velocity and quota attainment accurately each week.' },
        ],
        beforeAfter: [
          { metric: 'Pipeline Progression Speed', before: 'Manual Spreadsheet Triage', after: '+56% Faster Velocity' },
          { metric: 'Follow-Up Leakage', before: 'Missed Ad-Form Leads', after: 'Zero Dropped Follow-Ups' },
          { metric: 'Forecast Reliability', before: 'Manual Estimates', after: '94% Precision' },
        ],
        executionSteps: [
          { step: '01', title: 'Multi-Channel Lead Capture', detail: 'Consolidated website, ad forms, and partner referrals into one live schema.' },
          { step: '02', title: 'Smart Priority Assignment', detail: 'Routed high-intent leads immediately to balanced sales reps.' },
          { step: '03', title: 'Live Revenue Telemetry', detail: 'Delivered accurate weekly stage conversion and quota attainment views.' },
        ],
        outcomes: [
          { metric: '+56%', label: 'Pipeline Progression', detail: 'Faster movement from first inquiry to qualified commercial proposal.' },
          { metric: 'Zero', label: 'Dropped Follow-Ups', detail: 'Automated SLA reminders keep every active lead engaged.' },
          { metric: '94%', label: 'Forecast Precision', detail: 'Dependable weekly revenue visibility for leadership.' },
        ],
        clientQuote: {
          quote: "MindLyft AI didn't just implement a solution—they transformed our entire customer support operation. The AI chatbot handles complex queries with remarkable accuracy, and our team can now focus on high-value interactions.",
          author: 'Kartikey Vyas',
          role: 'Founder, Prakior Solutions',
        },
      },
    },
    {
      slug: 'derma-space-clinic',
      index: '10',
      title: 'Derma Space Skin & Hair Clinic',
      category: 'Healthcare & Clinics',
      logo: '/assets/clients/derma-space-clinic.png',
      image: '/src/assets/images/dermaspace_voice_scheduling_1796468467168.jpg',
      headline: 'AI Voice Agent & Automated Patient Scheduling Transformation',
      summary: 'Cut patient no-shows from 25% down to 5%, trimmed weekly scheduling admin from 40 hours to 8 hours, and boosted patient satisfaction to 96%.',
      tags: ['AI Voice Agent', 'Website Slot Scheduling', 'Live Doctor Calendar Sync', 'Automated Reminders'],
      metrics: {
        impactMetric: '25% → 5%',
        impactLabel: 'Patient No-Show Drop',
        timeline: '5 Weeks · Healthcare Voice & Scheduling AI',
        engagementType: 'AI Voice Agent & Clinic Automation',
        challenge: 'Derma Space Clinic struggled with manual handling of patient appointment bookings, confirmation calls, and follow-up tracking—consuming over 40 hours of staff time per week and resulting in a 25% patient no-show rate.',
        challengePoints: [
          '40+ hours weekly lost by front-desk staff on manual booking and confirmation calls',
          'High 25% patient no-show rate disrupting specialist consultation schedules',
          'Booking delays and phone queue congestion outside peak clinic reception hours',
          'Inconsistent post-visit follow-up tracking hurting overall patient experience',
        ],
        architectureSummary: 'Deployed an intelligent AI Voice Agent paired with automated website appointment scheduling—synced directly with live doctor availability calendars, smart confirmations, and automated patient reminders.',
        solutionFeatures: [
          { title: '24/7 AI Voice Receptionist', detail: 'Answers patient calls naturally to book, confirm, or reschedule clinic visits.' },
          { title: 'Automated Web Slot Booking', detail: 'Lets patients pick verified dermatology & hair specialist slots directly online.' },
          { title: 'Live Doctor Calendar Sync', detail: 'Prevents double bookings with real-time specialist schedule synchronization.' },
          { title: 'Smart Reminders & Follow-Ups', detail: 'Delivers timely pre-visit confirmations and care check-ins automatically.' },
        ],
        beforeAfter: [
          { metric: 'Patient No-Show Rate', before: '25% Missed Visits', after: '5% (80% Reduction)' },
          { metric: 'Weekly Admin Scheduling Time', before: '40+ hrs / week', after: '8 hrs / week (-80%)' },
          { metric: 'Patient Satisfaction Score', before: '78% Baseline', after: '96% Rating' },
        ],
        executionSteps: [
          { step: '01', title: 'Doctor Calendar & Slot Sync', detail: 'Connected specialist availability across dermatology and trichology consultation tracks in real time.' },
          { step: '02', title: 'AI Voice & Web Booking Agent', detail: 'Automated inbound appointment calls, rescheduling requests, and instant web booking confirmations.' },
          { step: '03', title: 'Automated Reminder Cadence', detail: 'Scheduled smart pre-visit confirmations and follow-up check-ins without front-desk manual calling.' },
        ],
        outcomes: [
          { metric: '25% → 5%', label: 'No-Show Rate Drop', detail: 'Automated voice and reminder workflows cut missed appointments by 80%.' },
          { metric: '40h → 8h', label: 'Weekly Admin Workload', detail: 'Saved 32+ staff hours every week so coordinators focus on patient care.' },
          { metric: '78% → 96%', label: 'Patient Satisfaction', detail: 'Seamless 24/7 booking and proactive reminders transformed clinic experience.' },
        ],
        clientQuote: {
          quote: 'The voice agent system has revolutionized our patient scheduling. No-shows dropped from 25% to 5%, and our staff can finally focus on what matters—patient care.',
          author: 'Dr. Poonam Patil',
          role: 'Founder, Dermaspace Clinic',
        },
      },
    },
  ];

  clientCases.forEach((c, idx) => {
    insertPortfolio.run(
      c.slug,
      c.title,
      c.category,
      c.summary,
      c.headline,
      c.image,
      c.logo,
      JSON.stringify(c.tags),
      `/case-studies/${c.slug}`,
      JSON.stringify({ index: c.index, ...c.metrics }),
      1,
      idx + 1
    );
  });

  // 8. Seed Products (6 Platforms with full experience_json)
  const insertProduct = db.prepare(
    `INSERT INTO products (slug, name, category, badge_status, short_description, long_description, logo_url, banner_url, images_json, video_url, modules_json, target_users_json, product_link, accent_type, experience_json, is_featured, status, display_order)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 'published', ?)`
  );

  const productsSeed = [
    {
      slug: 'emellos',
      name: 'EMELLOS',
      category: 'Business Communication & Digital Workflows',
      badgeStatus: 'Coming Soon',
      shortDescription: 'A future-ready intelligent platform designed to simplify business communication and digital workflows.',
      longDescription: 'EMELLOS unifies team coordination, structured workflow routing, departmental visibility, and operational follow-through in a single intelligent workspace built for modern organizations.',
      modules: [
        'Unified Digital Workflow Routing',
        'Company Department Monitor Integration',
        'Sales Tracker & Placement Assistance Modules',
        'AI-Assisted Action Summaries & Alerts',
      ],
      targetUsers: ['Operations Leaders', 'Cross-Functional Teams', 'Growing Enterprises'],
      accentType: 'gradient',
      bannerUrl: '/src/assets/images/dept_software_app_1795861593767.jpg',
    },
    {
      slug: 'hrms',
      name: 'HRMS',
      category: 'Human Resource Management',
      badgeStatus: 'Coming Soon',
      shortDescription: 'A human resource management platform designed to streamline employee management, attendance, and organisational processes.',
      longDescription: 'Built to bring clarity to people operations, MindLyft HRMS centralizes onboarding, attendance logs, leave approvals, role structures, and performance records in one cohesive interface.',
      modules: [
        'Employee Directory & Role Hierarchy',
        'Attendance & Shift Synchronization',
        'Leave & Approval Workflows',
        'Organisational Compliance Records',
      ],
      targetUsers: ['HR Teams', 'People Operations', 'Department Heads'],
      accentType: 'purple',
      bannerUrl: '/src/assets/images/case_enterprise_grid_1796293392150.jpg',
    },
    {
      slug: 'crms',
      name: 'CRMS',
      category: 'Customer Relationship Management',
      badgeStatus: 'Coming Soon',
      shortDescription: 'A customer relationship management solution to manage customer interactions, leads, and business relationships.',
      longDescription: 'MindLyft CRMS equips client-facing teams with structured lead tracking, interaction timelines, account health visibility, and follow-up automation so no opportunity slips through.',
      modules: [
        'Lead Capture & Qualification Pipelines',
        'Client Interaction & Communication Logs',
        'Account Lifecycle Tracking',
        'Renewal & Follow-Up Scheduling',
      ],
      targetUsers: ['Account Managers', 'Client Success', 'Business Development'],
      accentType: 'blue',
      bannerUrl: '/src/assets/images/delivery_architecture_grid_1796290685626.jpg',
    },
    {
      slug: 'erp',
      name: 'ERP',
      category: 'Enterprise Resource Planning',
      badgeStatus: 'Coming Soon',
      shortDescription: 'An integrated enterprise resource planning platform to connect business operations and improve efficiency.',
      longDescription: 'Designed as the operational backbone for scaling companies, MindLyft ERP connects procurement, inventory, resource allocation, and financial oversight into a unified real-time ledger.',
      modules: [
        'Operations & Inventory Synchronization',
        'Vendor & Procurement Management',
        'Resource Planning & Cost Tracking',
        'Executive Operational Reporting',
      ],
      targetUsers: ['COOs & Finance Teams', 'Supply & Operations', 'Enterprise Administrators'],
      accentType: 'gradient',
      bannerUrl: '/src/assets/images/delivery_engineering_core_1796290687508.jpg',
    },
    {
      slug: 'department-monitoring-system',
      name: 'DEPARTMENT MONITORING SYSTEM',
      category: 'Operational Visibility & Telemetry',
      badgeStatus: 'Coming Soon',
      shortDescription: 'An intelligent monitoring platform to track departmental activities, performance, and operational progress.',
      longDescription: 'Gain clear, real-time visibility across engineering, sales, support, and operations. The Department Monitoring System highlights milestone velocity, workload balance, and delivery bottlenecks without micromanagement.',
      modules: [
        'Cross-Department Activity Matrix',
        'Milestone & Deliverable Velocity Tracking',
        'Automated Bottleneck & Escalation Alerts',
        'Leadership Readiness Digests',
      ],
      targetUsers: ['Executive Leadership', 'Project Directors', 'Department Leads'],
      accentType: 'purple',
      bannerUrl: '/src/assets/images/delivery_audit_radar_1796290685645.jpg',
    },
    {
      slug: 'sales-tracker',
      name: 'SALES TRACKER',
      category: 'Sales Intelligence & Pipeline Analytics',
      badgeStatus: 'Coming Soon',
      shortDescription: 'A sales intelligence platform designed to monitor leads, sales activities, performance, and business growth.',
      longDescription: 'Built for revenue clarity, MindLyft Sales Tracker turns daily outreach, stage conversions, and deal progression into clean visual forecasts and actionable team insights.',
      modules: [
        'Real-Time Pipeline Stage Analytics',
        'Rep Activity & Conversion Attribution',
        'Target Attainment & Forecast Views',
        'Automated Deal Follow-Up Reminders',
      ],
      targetUsers: ['Sales Directors', 'Revenue Teams', 'Founders'],
      accentType: 'blue',
      bannerUrl: '/src/assets/images/delivery_governance_loop_1796290687196.jpg',
    },
  ];

  productsSeed.forEach((p, idx) => {
    const exp = PRODUCT_EXPERIENCES[p.slug] ?? {};
    insertProduct.run(
      p.slug,
      p.name,
      p.category,
      p.badgeStatus,
      p.shortDescription,
      p.longDescription,
      '/assets/mindlyft-mark.png',
      p.bannerUrl,
      JSON.stringify([p.bannerUrl]),
      (exp as { videoSrc?: string }).videoSrc || '/assets/aistudio/mindlyft-full-720_61bafedd.mp4',
      JSON.stringify(p.modules),
      JSON.stringify(p.targetUsers),
      `/products/${p.slug}`,
      p.accentType,
      JSON.stringify(exp),
      idx + 1
    );
  });

  // 9. Seed Services (12 Services)
  const insertService = db.prepare(
    `INSERT INTO services (slug, title, category, description, image, features_json, benefits_json, cta_text, cta_link, department_slug, icon_key, is_featured, status, display_order)
     VALUES (?, ?, ?, ?, ?, ?, ?, 'Explore Department', ?, ?, ?, 1, 'published', ?)`
  );

  const servicesSeed = [
    {
      slug: 'ai-strategy',
      title: 'AI Strategy & Consulting',
      category: 'Strategy & Advisory',
      description: 'AI readiness audits, use-case discovery, ROI roadmaps and AI governance.',
      capabilities: [
        'Organization-wide AI readiness and data maturity audits',
        'High-ROI use-case prioritization and execution roadmaps',
        'Enterprise AI governance, risk, and security frameworks',
      ],
      benefits: ['Align AI investments with measurable operational ROI', 'Eliminate pilot stall with clear governance guardrails'],
      departmentSlug: 'ai-lab',
      iconKey: 'compass',
      image: '/src/assets/images/delivery_audit_radar_1796290685645.jpg',
    },
    {
      slug: 'agentic-ai',
      title: 'Agentic AI & AI Agents',
      category: 'AI & Agents',
      description: 'Autonomous and multi-agent systems that plan, use tools and act, with human approvals.',
      capabilities: [
        'Multi-agent task planning and tool-use orchestration',
        'Human-in-the-loop checkpoints for high-stakes approvals',
        'Deterministic audit logging across agent workflows',
      ],
      benefits: ['Automate complex multi-step operations end to end', 'Keep leadership firmly in control of critical outcomes'],
      departmentSlug: 'ai-lab',
      iconKey: 'bot',
      image: '/src/assets/images/dept_ai_lab_1795861592932.jpg',
    },
    {
      slug: 'ai-automation-rpa',
      title: 'AI Automation & RPA',
      category: 'AI & Agents',
      description: 'Workflow automation and robotic process automation that remove repetitive manual work.',
      capabilities: [
        'Intelligent document intake and classification pipelines',
        'Event-driven ERP, CRM, and back-office synchronization',
        'Resilient exception handling with smart escalation alerts',
      ],
      benefits: ['Eliminate manual data entry and department handoff delays', 'Improve turnaround speed and operational accuracy'],
      departmentSlug: 'software-development',
      iconKey: 'workflow',
      image: '/src/assets/images/case_vramp_automation_1796293390649.jpg',
    },
    {
      slug: 'ai-chatbots',
      title: 'AI Chatbots & Conversational AI',
      category: 'AI & Agents',
      description: 'Website, WhatsApp and voice agents for sales, support and appointment booking.',
      capabilities: [
        'Omnichannel web, WhatsApp, and natural voice assistants',
        'Automated lead qualification and live calendar booking',
        'Context-preserving handoff to human support specialists',
      ],
      benefits: ['Respond to customer inquiries accurately 24/7', 'Capture and qualify inbound pipeline automatically'],
      departmentSlug: 'ai-lab',
      iconKey: 'message',
      image: '/src/assets/images/dermaspace_voice_scheduling_1796468467168.jpg',
    },
    {
      slug: 'custom-ai',
      title: 'Custom AI Development',
      category: 'LLMs & Custom AI',
      description: 'Bespoke machine-learning, NLP and computer-vision models built on your data.',
      capabilities: [
        'Custom predictive modeling and anomaly detection systems',
        'Natural language processing and classification pipelines',
        'Real-time computer vision inspection and visual parsing',
      ],
      benefits: ['Solve domain challenges off-the-shelf tools miss', 'Own tailored models trained specifically on your operations'],
      departmentSlug: 'ai-lab',
      iconKey: 'code',
      image: '/src/assets/images/about_ai_core_1795861591658.jpg',
    },
    {
      slug: 'slm-llm',
      title: 'SLM / LLM Solutions',
      category: 'LLMs & Custom AI',
      description: 'Model selection, fine-tuning and private deployment of small and large language models.',
      capabilities: [
        'Benchmarking and domain fine-tuning of SLMs and LLMs',
        'Private VPC and on-premise inference deployment',
        'Latency, token cost, and accuracy optimization harnesses',
      ],
      benefits: ['Retain complete ownership and privacy over proprietary weights', 'Lower inference costs with task-tuned compact models'],
      departmentSlug: 'ai-lab',
      iconKey: 'sparkles',
      image: '/src/assets/images/devionx_sdlc_automation_1796468466256.jpg',
    },
    {
      slug: 'rag-enterprise-ai',
      title: 'RAG & Enterprise Knowledge AI',
      category: 'LLMs & Custom AI',
      description: 'Secure assistants that answer from your documents and systems, with citations.',
      capabilities: [
        'Hybrid vector + keyword retrieval over private repositories',
        'Verifiable source citations and role-based access control',
        'Continuous document indexing from SharePoint, Drive, and databases',
      ],
      benefits: ['Give teams instant, verified answers from internal knowledge', 'Prevent hallucinations with strict document grounding'],
      departmentSlug: 'ai-lab',
      iconKey: 'database',
      image: '/src/assets/images/case_enterprise_grid_1796293392150.jpg',
    },
    {
      slug: 'ai-analytics',
      title: 'AI-Powered Analytics',
      category: 'Data & Engineering',
      description: 'Dashboards, forecasting and natural-language insights from your business data.',
      capabilities: [
        'Natural-language querying across live SQL and warehouse data',
        'Demand, revenue, and operational bottleneck forecasting',
        'Executive scorecards with automated anomaly narratives',
      ],
      benefits: ['Turn scattered spreadsheets into instant decision clarity', 'Empower non-technical leads to explore live metrics effortlessly'],
      departmentSlug: 'software-development',
      iconKey: 'chart',
      image: '/src/assets/images/delivery_governance_loop_1796290687196.jpg',
    },
    {
      slug: 'ai-integration-engineering',
      title: 'AI Integration & Software Engineering',
      category: 'Data & Engineering',
      description: 'Production-grade APIs, cloud deployment and integration with your CRM, ERP and systems.',
      capabilities: [
        'Scalable REST and event-driven AI microservice APIs',
        'Deep integration into existing CRM, ERP, and HRMS stacks',
        'Observability, rate limiting, and cloud-native CI/CD',
      ],
      benefits: ['Embed intelligence seamlessly into tools teams already use', 'Ship dependable, enterprise-hardened software architecture'],
      departmentSlug: 'software-development',
      iconKey: 'share',
      image: '/src/assets/images/delivery_architecture_grid_1796290685626.jpg',
    },
    {
      slug: 'ai-outsourcing-teams',
      title: 'AI Outsourcing & Dedicated Teams',
      category: 'Strategy & Advisory',
      description: 'Dedicated AI/ML engineers and delivery teams that work in your time zone.',
      capabilities: [
        'Vetted ML engineers, full-stack builders, and QA specialists',
        'Embedded sprint collaboration synchronized to your time zone',
        'Transparent weekly deliverables and direct engineering ownership',
      ],
      benefits: ['Scale specialized AI delivery without months of recruiting', 'Accelerate roadmap velocity with cohesive engineering squads'],
      departmentSlug: 'software-development',
      iconKey: 'users',
      image: '/src/assets/images/delivery_engineering_core_1796290687508.jpg',
    },
    {
      slug: 'website-development',
      title: 'Website Development',
      category: 'Web & Mobile Apps',
      description: 'Fast, SEO-ready corporate websites, landing pages and e-commerce stores.',
      capabilities: [
        'High-conversion corporate platforms and launch sites',
        'Technical SEO, structured metadata, and sub-second performance',
        'Interactive 3D visuals and integrated AI chat/lead capture',
      ],
      benefits: ['Establish authoritative brand trust across desktop and mobile', 'Convert visitor traffic cleanly with measurable analytics'],
      departmentSlug: 'software-development',
      iconKey: 'globe',
      image: '/src/assets/images/dept_software_app_1795861593767.jpg',
    },
    {
      slug: 'app-development',
      title: 'App Development',
      category: 'Web & Mobile Apps',
      description: 'iOS, Android and cross-platform mobile apps with AI features built in.',
      capabilities: [
        'Native iOS, Android, and cross-platform mobile builds',
        'Voice, vision, and smart recommendation features in-app',
        'Offline-resilient sync with enterprise cloud backends',
      ],
      benefits: ['Deliver responsive mobile workflows to customers and field teams', 'Unify mobile experiences tightly with core platform data'],
      departmentSlug: 'app-development',
      iconKey: 'smartphone',
      image: '/src/assets/images/dept_app_dev_1796290020392.jpg',
    },
  ];

  servicesSeed.forEach((s, idx) => {
    insertService.run(
      s.slug,
      s.title,
      s.category,
      s.description,
      s.image,
      JSON.stringify(s.capabilities),
      JSON.stringify(s.benefits),
      `/departments/${s.departmentSlug}`,
      s.departmentSlug,
      s.iconKey,
      idx + 1
    );
  });

  // 10. Seed R&D (7 Departments + 4 Lab Tracks)
  const insertResearch = db.prepare(
    `INSERT INTO research_projects (slug, index_label, title, tagline, category, description, long_description, image, document_url, focus_areas_json, deliverables_json, architecture_highlights_json, research_status, status, display_order)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'published', ?)`
  );

  const departmentsSeed = [
    {
      slug: 'ai-lab',
      index: '01',
      title: 'AI Lab',
      tagline: 'Applied Intelligence, Agentic Systems & Computer Vision',
      description: 'Artificial Intelligence, Machine Learning, Deep Learning, Generative AI, Agentic AI, Computer Vision, and intelligent automation.',
      longDescription: 'The MindLyft AI Lab serves as our applied research and model engineering engine. We build reliable machine learning pipelines, domain-adapted generative AI assistants, autonomous agent workflows, and real-time computer vision models designed for measurable business clarity.',
      image: '/src/assets/images/dept_ai_lab_1795861592932.jpg',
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
      highlights: [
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
      description: 'Robotics engineering, intelligent robotic systems, automation, sensors, and hardware-software integration.',
      longDescription: 'Our Robotics division bridges mechanical design, embedded control firmware, and AI perception. We engineer intelligent robotic manipulators, autonomous mobile platforms, and synchronized sensor arrays built for dependable real-world operation.',
      image: '/src/assets/images/dept_robotics_1795861593103.jpg',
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
      highlights: [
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
      description: 'Drone technology, UAV development, aerial intelligence, autonomous navigation, and computer vision applications.',
      longDescription: 'MindLyft AI Drones develops unmanned aerial systems equipped with onboard perception and autonomous mission planning. From precision mapping and infrastructure inspection to aerial telemetry, we turn flight data into actionable operational intelligence.',
      image: '/src/assets/images/dept_drones_1795861593749.jpg',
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
      highlights: [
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
      description: 'Modern mobile application development, Android applications, iOS applications, cross-platform solutions, and AI-powered applications.',
      longDescription: 'Our App Development team crafts fast, intuitive mobile applications for iOS, Android, and cross-platform ecosystems. Every app is engineered with clean architecture, offline resilience, and native AI capabilities that feel effortless to end users.',
      image: '/src/assets/images/dept_app_dev_1796290020392.jpg',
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
      highlights: [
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
      description: 'Custom software, enterprise applications, web development, cloud-based systems, APIs, and intelligent business platforms.',
      longDescription: 'Software Development at MindLyft AI delivers custom web platforms, scalable cloud backends, and integrated enterprise systems. We design clean, maintainable codebases that connect disparate business workflows into a single dependable source of truth.',
      image: '/src/assets/images/dept_software_app_1795861593767.jpg',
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
      highlights: [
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
      description: 'Product design, proof of concept development, rapid prototyping, hardware integration, and technology experimentation.',
      longDescription: 'Our Prototyping division turns ambitious technical concepts into working, testable artifacts in weeks rather than months. Combining CAD modeling, additive manufacturing, embedded electronics, and rapid software interfaces, we de-risk innovation early.',
      image: '/src/assets/images/dept_prototyping_1795861594301.jpg',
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
      highlights: [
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
      description: 'Virtual reality environments, 3D digital twins, spatial training simulations, and interactive XR engineering.',
      longDescription: 'Our VR & Spatial Computing division designs immersive 3D simulation labs, real-time factory digital twins, and interactive training environments. By connecting spatial rendering with live AI telemetry and sensor feeds, teams visualize, stress-test, and train inside realistic virtual environments before real-world rollout.',
      image: '/src/assets/images/rnd_vr_spatial_lab_1796466818848.jpg',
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
      highlights: [
        'Low-latency 90fps spatial rendering pipelines',
        'Bi-directional WebSocket sync with physical IoT & robotics sensors',
        'Cross-device deployment across enterprise XR headsets & desktop views',
      ],
    },
  ];

  departmentsSeed.forEach((d, idx) => {
    insertResearch.run(
      d.slug,
      d.index,
      d.title,
      d.tagline,
      'department',
      d.description,
      d.longDescription,
      d.image,
      '/assets/aistudio/MindLyftAI_Business_Automation_IT_Solutions_Print_CMYK_3mmBleed_fb9592ad.pdf',
      JSON.stringify(d.focusAreas),
      JSON.stringify(d.deliverables),
      JSON.stringify(d.highlights),
      'Active',
      idx + 1
    );
  });

  // 11. Seed Team Members
  const insertTeam = db.prepare(
    `INSERT INTO team_members (slug, index_label, member_group, name, initials, designation, department, affiliation, location, photo, bio, expertise_json, focus_highlights_json, socials_json, is_featured, status, display_order)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'published', ?)`
  );

  const teamSeed = [
    {
      slug: 'shubham-jadhav',
      index: '01',
      group: 'Director',
      name: 'Mr. Shubham Jadhav',
      initials: 'SJ',
      role: 'Director · Software Engineer | SGI',
      department: 'Executive Leadership',
      affiliation: '5 Years Experience · AI & Intelligent Systems',
      location: 'Pune, India',
      photo: '/assets/aistudio/Screenshot_2026-12-03_165549_9aa78c2c.png',
      bio: 'Shubham Jadhav is a Software Engineer with 5 years of experience in AI, Advanced Software Systems, and Intelligent System Designs. He has successfully led and contributed to multiple high-impact projects focused on automation and machine learning, developing scalable solutions that enable intelligent digital transformation.',
      expertise: ['Artificial Intelligence', 'Advanced Software Systems', 'Intelligent System Design', 'Automation & ML'],
      highlights: [
        '5 years of engineering leadership across AI, advanced software systems, and intelligent system design.',
        'Led high-impact automation and machine learning projects delivering scalable digital transformation.',
        'Directs MindLyft AI technical roadmap and core engineering delivery alongside Abhishek and Prajwal.',
      ],
      socials: { linkedin: 'https://www.linkedin.com/company/mindlyft-ai', website: 'https://www.mindlyftai.com' },
      isFeatured: 1,
    },
    {
      slug: 'abhishek',
      index: '02',
      group: 'Team Members',
      name: 'Abhishek',
      initials: 'AB',
      role: 'Lead AI & Full-Stack Systems Engineer',
      department: 'AI & Software Systems',
      affiliation: 'Core Engineering · Enterprise AI & Cloud Systems',
      location: 'Pune, India',
      photo: '/src/assets/images/client_portrait_one_1796040812741.jpg',
      bio: 'Leads full-stack architecture, multi-agent workflow orchestration, and scalable cloud APIs—translating complex operational requirements into fast, reliable enterprise software.',
      expertise: ['Agentic AI Systems', 'TypeScript & Node.js', 'React Architecture', 'Enterprise APIs'],
      highlights: [
        'Architects intake, approval routing, and workflow state engines across the EMELLOS platform.',
        'Designs low-latency model integration layers and audit-grade cloud telemetry.',
        'Builds unified operational control interfaces for enterprise product deployments.',
      ],
      socials: { linkedin: 'https://www.linkedin.com/company/mindlyft-ai', github: 'https://github.com' },
      isFeatured: 0,
    },
    {
      slug: 'prajwal',
      index: '03',
      group: 'Team Members',
      name: 'Prajwal',
      initials: 'PR',
      role: 'Robotics, Vision & Automation Engineer',
      department: 'Robotics & Edge AI',
      affiliation: 'Core Engineering · Edge AI & Applied Mechatronics',
      location: 'Pune, India',
      photo: '/src/assets/images/client_portrait_three_1796040813119.jpg',
      bio: 'Specializes in real-time computer vision, embedded edge inference, and industrial automation—connecting physical hardware and sensor telemetry with intelligent control software.',
      expertise: ['Computer Vision', 'Edge AI Inference', 'Robotics Telemetry', 'Industrial Automation'],
      highlights: [
        'Engineers low-latency visual inspection models for industrial robotics and automated lines.',
        'Builds sensor-fusion pipelines streaming real-time health diagnostics into cloud dashboards.',
        'Supports end-to-end hardware prototyping and field-deployment reliability testing.',
      ],
      socials: { linkedin: 'https://www.linkedin.com/company/mindlyft-ai', github: 'https://github.com' },
      isFeatured: 0,
    },
    {
      slug: 'srijan-pal-singh',
      index: '04',
      group: 'Chairman',
      name: 'Mr. Srijan Pal Singh',
      initials: 'SP',
      role: 'Honorary Chairman',
      department: 'Board & Visionary Leadership',
      affiliation: 'Former Advisor to President Dr. A.P.J. Abdul Kalam · IIM Ahmedabad Gold Medalist',
      location: 'New Delhi / Pune, India',
      photo: '/src/assets/images/people/srijan_pal_singh.jpg',
      bio: 'Scientist, author, public speaker, and education innovator. Founder & CEO of the Dr. A.P.J. Abdul Kalam Centre and co-author of bestselling books advancing innovation, education, and national development.',
      expertise: ['National Innovation', 'AI Policy & Ethics', 'STEM Education'],
      highlights: ['Guides MindLyft AI educational mission and national institutional partnerships.'],
      socials: { linkedin: 'https://www.linkedin.com/company/mindlyft-ai' },
      isFeatured: 1,
    },
    {
      slug: 'pooja-ahire',
      index: '05',
      group: 'Executive',
      name: 'Ms. Pooja Ahire',
      initials: 'PA',
      role: 'Founder & Managing Director',
      department: 'Executive Leadership',
      affiliation: 'Vice President at Kalam Centre',
      location: 'Pune, India',
      photo: '/src/assets/images/people/pooja_ahire.jpg',
      bio: 'Leads MindLyft AI with a mission to make Artificial Intelligence practical and accessible. Combines strategic leadership with curiosity-driven education and youth empowerment initiatives at the Kalam Centre.',
      expertise: ['Executive Strategy', 'AI Education', 'Enterprise Partnerships'],
      highlights: ['Drives MindLyft AI enterprise vision and C3iHub IIT Kanpur educational programs.'],
      socials: { linkedin: 'https://www.linkedin.com/company/mindlyft-ai' },
      isFeatured: 1,
    },
    {
      slug: 'mahesh-shinde',
      index: '06',
      group: 'Executive',
      name: 'Mr. Mahesh Shinde',
      initials: 'MS',
      role: 'Co-Founder & Director',
      department: 'Executive Leadership',
      affiliation: 'Founder & Director, Dnyandeep Academy',
      location: 'Pune, India',
      photo: '/src/assets/images/people/mahesh_shinde.jpg',
      bio: 'Educator, mentor, and author of 12+ reference books with degrees in Agriculture, Economics, and Law from SPPU, Pune—driving institutional excellence and educational scale.',
      expertise: ['Academic Governance', 'Institutional Scale', 'Curriculum Design'],
      highlights: ['Leads institutional growth, governance, and academic partnerships across India.'],
      socials: { linkedin: 'https://www.linkedin.com/company/mindlyft-ai' },
      isFeatured: 1,
    },
  ];

  teamSeed.forEach((m, idx) => {
    insertTeam.run(
      m.slug,
      m.index,
      m.group,
      m.name,
      m.initials,
      m.role,
      m.department,
      m.affiliation,
      m.location,
      m.photo,
      m.bio,
      JSON.stringify(m.expertise),
      JSON.stringify(m.highlights),
      JSON.stringify(m.socials),
      m.isFeatured,
      idx + 1
    );
  });

  // 12. Seed Events & Sessions
  const insertEvent = db.prepare(
    `INSERT INTO events_sessions (slug, name, description, banner_image, event_date, start_time, end_time, location, speaker_name, registration_link, category, event_status, visibility, display_order)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'published', ?)`
  );
  insertEvent.run(
    'agentic-ai-enterprise-summit-2026',
    'Agentic AI & Enterprise Automation Live Session',
    'Hands-on architecture walkthrough on multi-agent orchestration, private RAG guardrails, and live workflow deployment.',
    '/src/assets/images/dept_ai_lab_1795861592932.jpg',
    '2026-12-18',
    '11:00',
    '13:00',
    'MindLyft AI Akurdi Campus, Pune & Online',
    'Mr. Shubham Jadhav',
    '/register',
    'Workshop',
    'Upcoming',
    1
  );
  insertEvent.run(
    'c3ihub-iitk-ai-cybersecurity-cohort',
    'C3iHub IIT Kanpur × MindLyft AI Cohort Briefing',
    'Orientation session covering Generative AI, Agentic Systems, and Cybersecurity certification tracks at our Akurdi Innovation Centre.',
    '/src/assets/images/rnd_partnership_lab_1796466818853.jpg',
    '2026-12-26',
    '16:00',
    '17:30',
    'Akurdi Learning & Innovation Centre, Pune',
    'Ms. Pooja Ahire',
    '/register',
    'Cohort Briefing',
    'Upcoming',
    2
  );
  insertEvent.run(
    'robotics-uav-edge-vision-demo',
    'Autonomous Robotics & Aerial Vision R&D Demo Day',
    'Live demonstration of sensor fusion, autonomous UAV inspection pipelines, and industrial digital twins.',
    '/src/assets/images/dept_drones_1795861593749.jpg',
    '2027-01-09',
    '10:30',
    '13:30',
    'MindLyft Robotics & UAV Lab, Pune',
    'Prajwal',
    '/register',
    'Demo Day',
    'Upcoming',
    3
  );

  // 13. Seed Media Library with existing site assets
  const insertMedia = db.prepare(
    `INSERT INTO media_library (filename, original_name, folder, mime_type, media_type, size_bytes, url, alt_text, uploaded_by)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  const mediaSeed = [
    { name: 'mindlyft-mark.png', folder: 'brand', mime: 'image/png', type: 'image', url: '/assets/mindlyft-mark.png', alt: 'MindLyft AI Logo' },
    { name: 'dept_ai_lab.jpg', folder: 'departments', mime: 'image/jpeg', type: 'image', url: '/src/assets/images/dept_ai_lab_1795861592932.jpg', alt: 'AI Lab' },
    { name: 'dept_robotics.jpg', folder: 'departments', mime: 'image/jpeg', type: 'image', url: '/src/assets/images/dept_robotics_1795861593103.jpg', alt: 'Robotics Lab' },
    { name: 'dept_drones.jpg', folder: 'departments', mime: 'image/jpeg', type: 'image', url: '/src/assets/images/dept_drones_1795861593749.jpg', alt: 'Drones Lab' },
    { name: 'dept_software_app.jpg', folder: 'departments', mime: 'image/jpeg', type: 'image', url: '/src/assets/images/dept_software_app_1795861593767.jpg', alt: 'Software Development' },
    { name: 'rnd_partnership_lab.jpg', folder: 'rnd', mime: 'image/jpeg', type: 'image', url: '/src/assets/images/rnd_partnership_lab_1796466818853.jpg', alt: 'R&D Partnership Lab' },
    { name: 'rnd_vr_spatial_lab.jpg', folder: 'rnd', mime: 'image/jpeg', type: 'image', url: '/src/assets/images/rnd_vr_spatial_lab_1796466818848.jpg', alt: 'VR & Spatial Lab' },
    { name: 'mindlyft-full-720.mp4', folder: 'videos', mime: 'video/mp4', type: 'video', url: '/assets/aistudio/mindlyft-full-720_61bafedd.mp4', alt: 'MindLyft AI Platform Showcase Video' },
    { name: 'MindLyftAI_Brochure.pdf', folder: 'documents', mime: 'application/pdf', type: 'document', url: '/assets/aistudio/MindLyftAI_Business_Automation_IT_Solutions_Print_CMYK_3mmBleed_fb9592ad.pdf', alt: 'MindLyft AI Brochure PDF' },
  ];
  for (const m of mediaSeed) {
    insertMedia.run(m.name, m.name, m.folder, m.mime, m.type, 0, m.url, m.alt, superAdminId);
  }

  // Initial Activity Log
  db.prepare(
    `INSERT INTO activity_logs (admin_id, admin_name, admin_email, module, action, entity_type, entity_id, entity_label, status, details)
     VALUES (?, ?, ?, 'dashboard', 'system_seed', 'cms', 1, 'MindLyft AI CMS', 'published', 'Initialized database-backed CMS with existing MindLyft AI content.')`
  ).run(superAdminId, 'MindLyft Super Admin', adminEmail);
}

/**
 * Aligns legacy seeded page_sections rows in existing SQLite DBs with the current
 * website section structure & copy (without overwriting admin-customized sections).
 */
export function syncSeededSectionsWithTheme(): void {
  const updateByOldTitle = (
    sectionKey: string,
    oldTitle: string,
    next: { title: string; subheading?: string; description?: string; contentPatch?: Record<string, unknown>; order?: number }
  ) => {
    const row = db
      .prepare('SELECT id, title, content_json, published_snapshot_json FROM page_sections WHERE section_key = ?')
      .get(sectionKey) as { id: number; title: string; content_json: string; published_snapshot_json: string | null } | undefined;
    if (!row || row.title !== oldTitle) return;

    let content: Record<string, unknown> = {};
    try {
      content = JSON.parse(row.content_json || '{}') as Record<string, unknown>;
    } catch {
      content = {};
    }
    const mergedContent = { ...content, ...(next.contentPatch || {}) };
    if (content.bgColor === '#FFFFFF' || content.bgColor === '#F7F8FC' || content.bgColor === '#03040D') {
      mergedContent.bgType = 'default';
      delete mergedContent.bgColor;
    }

    const snap = row.published_snapshot_json
      ? (() => {
          try {
            const parsed = JSON.parse(row.published_snapshot_json) as Record<string, unknown>;
            return JSON.stringify({
              ...parsed,
              title: next.title,
              ...(next.subheading ? { subheading: next.subheading } : {}),
              ...(next.description ? { description: next.description } : {}),
              content: mergedContent,
            });
          } catch {
            return null;
          }
        })()
      : null;

    db.prepare(
      `UPDATE page_sections
       SET title = ?,
           subheading = COALESCE(?, subheading),
           description = COALESCE(?, description),
           content_json = ?,
           published_snapshot_json = COALESCE(?, published_snapshot_json),
           display_order = COALESCE(?, display_order)
       WHERE id = ?`
    ).run(
      next.title,
      next.subheading ?? null,
      next.description ?? null,
      JSON.stringify(mergedContent),
      snap,
      next.order ?? null,
      row.id
    );
  };

  // Fix Home FAQ duplicate "Questions" bug + align Home section titles/descriptions
  updateByOldTitle('home-faq', 'Frequently Asked Questions', {
    title: 'Frequently Asked',
    contentPatch: { highlightText: 'Questions' },
    order: 6,
  });
  updateByOldTitle('home-hero', 'Software built around your business.', {
    title: 'Building Digital Solutions That Matter',
    subheading: 'Interactive 3D AI Hero',
    description: 'We empower organizations with AI that turns complex challenges into real-world outcomes.',
    contentPatch: { primaryButtonText: 'Start Your Project', slides: undefined },
    order: 1,
  });
  updateByOldTitle('home-future-capabilities', 'Beyond Technology.', {
    title: 'How MindLyft AI',
    subheading: 'Vision & Future Capabilities',
    description: 'Five foundational pillars uniting applied artificial intelligence, autonomous robotics, and cloud platforms into practical enterprise intelligence.',
    contentPatch: { highlightText: 'Sees the Future' },
    order: 2,
  });
  updateByOldTitle('home-about-purpose', 'Intelligence That Moves', {
    title: 'Intelligence That Moves',
    subheading: 'About MindLyft AI',
    description: 'Headquartered in Pune and rooted in practical engineering, MindLyft AI brings together dedicated teams across Artificial Intelligence, Robotics, Autonomous Drones, VR Spatial Computing, and enterprise software platforms.',
    contentPatch: { highlightText: 'Every Workflow Forward', secondaryButtonText: 'Meet Leadership', secondaryButtonLink: '/team' },
    order: 3,
  });
  updateByOldTitle('home-trusted-partners', 'Trusted By', {
    title: 'Trusted by Industry Leaders',
    subheading: 'Trusted Partners',
    description: 'Powering Innovation for Companies Worldwide',
    order: 4,
  });
  updateByOldTitle('home-testimonials', 'Trusted by Visionary', {
    title: 'Real Experiences.',
    subheading: 'Client Testimonials',
    description: 'Hover over any partner review card to flip it open and watch an AI-generated talking executive video testimonial.',
    contentPatch: { highlightText: 'Real Impact.' },
    order: 7,
  });
  updateByOldTitle('rd-departments', 'Where Applied Research Becomes Production Systems', {
    title: 'MindLyft R&D Labs',
    subheading: 'All Research and Development Labs',
    description: 'Seven dedicated engineering and applied intelligence divisions turning research into production technology.',
    order: 2,
  });
  updateByOldTitle('rd-hero', 'Applied Neural Intelligence & Agentic Reasoning', {
    title: 'MindLyft R&D Innovation Labs',
    subheading: 'Research and Development Showcase',
    order: 1,
  });

  // Fix team-hero description if still on pre-merge text
  const teamHero = db
    .prepare("SELECT id, description FROM page_sections WHERE section_key = 'team-hero'")
    .get() as { id: number; description: string } | undefined;
  if (teamHero && teamHero.description.includes('executive leadership and core engineering specialists connecting applied')) {
    db.prepare('UPDATE page_sections SET description = ? WHERE id = ?').run(
      'Meet the people turning AI, robotics, and software into practical solutions.',
      teamHero.id
    );
  }

  // Remove obsolete legacy placeholder sections that no longer exist on the live site (only if they match original seed titles)
  db.prepare(
    "DELETE FROM page_sections WHERE (section_key = 'home-brand-statement' AND title LIKE 'Beyond Automation%') OR (section_key = 'home-cta' AND title LIKE 'Have an Idea%') OR (section_key = 'team-core' AND title = 'Core Leadership & Advisors') OR (section_key = 'rd-lab-tracks' AND title = 'From Emerging Technology to Tested Prototypes') OR (section_key = 'rd-partnership' AND title = 'Partner With MindLyft AI R&D')"
  ).run();

  // Ensure services-cta exists on /services
  const servicesPage = db.prepare("SELECT id FROM website_pages WHERE slug = '/services'").get() as
    | { id: number }
    | undefined;
  if (servicesPage) {
    const hasCta = db
      .prepare("SELECT id FROM page_sections WHERE page_id = ? AND section_key = 'services-cta'")
      .get(servicesPage.id);
    if (!hasCta) {
      db.prepare(
        `INSERT INTO page_sections (page_id, section_key, section_type, title, subheading, description, content_json, display_order, is_visible, desktop_visible, mobile_visible, status)
         VALUES (?, 'services-cta', 'cta', 'Ready to Put AI to Work', 'Engineering Consultation', 'Connect with our engineering team in Pune to scope an AI strategy audit, custom agent workflow, or dedicated development squad.', ?, 4, 1, 1, 1, 'published')`
      ).run(
        servicesPage.id,
        JSON.stringify({
          highlightText: 'Inside Your Organization?',
          primaryButtonText: 'Schedule a Consultation',
          primaryButtonLink: 'collab:Engineering Service Consultation',
          secondaryButtonText: 'Explore Product Suite',
          secondaryButtonLink: '/products',
          alignment: 'center',
        })
      );
    }
  }

  alignSeedTextWithDisplayedDesign();
}

/**
 * Some built-in blocks were seeded with text the page design never showed (the design had its own
 * hardcoded wording). Those blocks now read their text from the CMS, so for blocks nobody has edited
 * yet we copy the wording visitors actually see into the CMS. That keeps the live site unchanged and
 * makes the admin show the real text. A block is only touched while title, subheading and
 * description all still match the original seed exactly, so admin edits are never overwritten.
 */
function alignSeedTextWithDisplayedDesign(): void {
  type Text = { title: string; subheading: string; description: string };
  const rules: Array<{ key: string; seed: Text; next: Text; contentPatch?: (c: Record<string, unknown>) => Record<string, unknown> }> = [
    {
      key: 'services-hero',
      seed: {
        title: 'Websites that work as hard as you do',
        subheading: 'AI & Engineering Services',
        description: 'Fast, secure and responsive websites, mobile apps, cloud, and practical AI built to convert.',
      },
      next: {
        title: 'Websites that work as hard as you do',
        subheading: 'Our services',
        description: 'Fast, secure and responsive websites and web apps built to convert.',
      },
      contentPatch: (c) => ({
        ...c,
        highlightText: 'work as hard',
        ...(c.primaryButtonText === 'Talk to Us' || !c.primaryButtonText ? { primaryButtonText: 'Talk to us' } : {}),
      }),
    },
    {
      key: 'services-delivery',
      seed: {
        title: 'How We Deliver Production AI',
        subheading: 'Delivery Lifecycle',
        description: 'Four structured phases from readiness audit to governed production operation.',
      },
      next: {
        title: 'Every engagement follows a disciplined engineering pattern for reliability and scale.',
        subheading: '',
        description:
          'Four structured stages take your organization from initial readiness audit to governed production AI without operational guesswork.',
      },
    },
    {
      key: 'services-showcase',
      seed: {
        title: 'Enterprise AI & Engineering Services',
        subheading: 'Service Capabilities',
        description:
          'Explore all twelve specialized practices across strategy, autonomous agents, private models, data engineering, and software delivery.',
      },
      next: {
        title: 'Enterprise AI & Engineering Services',
        subheading: '',
        description:
          'Explore all twelve specialized practices across strategy, autonomous agents, private models, data engineering, and software delivery.',
      },
    },
    {
      key: 'portfolio-hero',
      seed: {
        title: 'Ideas turned into AI products',
        subheading: 'MindLyft AI Portfolio Tunnel',
        description: 'We research, prototype and launch new AI products with you, fast.',
      },
      next: { title: 'Crafting Tomorrow’s Autonomous Intelligence', subheading: '', description: '' },
      contentPatch: (c) => ({ ...c, highlightText: 'Autonomous Intelligence' }),
    },
    {
      key: 'portfolio-metrics',
      seed: {
        title: 'Verified Portfolio Impact',
        subheading: 'Impact Metrics',
        description: 'Enterprise, academia & public sector reach.',
      },
      next: { title: '', subheading: '', description: '' },
    },
    {
      key: 'portfolio-collaborations',
      seed: {
        title: 'Strategic Collaborations & Institutional Partners',
        subheading: 'Institutional Ecosystem',
        description: 'Academic, space, and public-sector research alliances.',
      },
      next: {
        title: 'With Acknowledgement & Institutional Support',
        subheading: 'Strategic Collaborations',
        description: '',
      },
      contentPatch: (c) => ({ ...c, highlightText: 'Institutional Support' }),
    },
    {
      key: 'home-trusted-partners',
      seed: {
        title: 'Trusted by Industry Leaders',
        subheading: 'Trusted Partners',
        description: 'Powering Innovation for Companies Worldwide',
      },
      next: { title: 'Trusted by Industry Leaders', subheading: '', description: 'Powering Innovation for Companies Worldwide' },
    },
    {
      key: 'home-why-choose',
      seed: {
        title: 'What Makes MindLyft AI',
        subheading: 'Why Choose MindLyft AI',
        description:
          'Engineered from first principles to unite intelligent automation, robotics R&D, and measurable enterprise delivery.',
      },
      next: {
        title: 'What Makes MindLyft AI',
        subheading: '',
        description:
          'Engineered from first principles to unite intelligent automation, robotics R&D, and measurable enterprise delivery.',
      },
    },
    {
      key: 'home-faq',
      seed: {
        title: 'Frequently Asked',
        subheading: 'FAQ · Answers & Clarity',
        description:
          'Everything you need to know about MindLyft AI platforms, automation systems, and custom enterprise deployment.',
      },
      next: {
        title: 'Frequently Asked',
        subheading: '',
        description:
          'Everything you need to know about MindLyft AI platforms, automation systems, and custom enterprise deployment.',
      },
    },
    {
      key: 'products-hero',
      seed: {
        title: 'Intelligent products.',
        subheading: 'MindLyft AI Enterprise Suite',
        description:
          'We design and build AI products, deliver solutions shaped around your industry, and run the IT services behind them.',
      },
      next: {
        title: 'Intelligent products.',
        subheading: '',
        description:
          'We design and build AI products, deliver solutions shaped around your industry, and run the IT services behind them.',
      },
    },
    {
      key: 'rd-departments',
      seed: {
        title: 'MindLyft R&D Labs',
        subheading: 'All Research and Development Labs',
        description:
          'Seven dedicated engineering and applied intelligence divisions turning research into production technology.',
      },
      next: {
        title: 'MindLyft R&D Labs',
        subheading: '',
        description:
          'Seven dedicated engineering and applied intelligence divisions turning research into production technology.',
      },
    },
    {
      key: 'team-hero',
      seed: {
        title: 'Minds Engineering',
        subheading: 'Leadership and Engineering Constellation',
        description: 'Meet the people turning AI, robotics, and software into practical solutions.',
      },
      next: {
        title: 'Minds Engineering',
        subheading: '',
        description: 'Meet the people turning AI, robotics, and software into practical solutions.',
      },
    },
  ];

  const same = (a: Partial<Text>, b: Text) =>
    (a.title ?? '') === b.title && (a.subheading ?? '') === b.subheading && (a.description ?? '') === b.description;
  const parse = (json: string | null | undefined): Record<string, unknown> | null => {
    if (!json) return null;
    try {
      return JSON.parse(json) as Record<string, unknown>;
    } catch {
      return null;
    }
  };

  const select = db.prepare(
    'SELECT id, title, subheading, description, content_json, published_snapshot_json FROM page_sections WHERE section_key = ?'
  );
  const updateDraft = db.prepare(
    'UPDATE page_sections SET title = ?, subheading = ?, description = ?, content_json = ? WHERE id = ?'
  );
  const updateSnap = db.prepare('UPDATE page_sections SET published_snapshot_json = ? WHERE id = ?');

  for (const rule of rules) {
    const row = select.get(rule.key) as
      | { id: number; title: string; subheading: string; description: string; content_json: string; published_snapshot_json: string | null }
      | undefined;
    if (!row) continue;

    if (same(row, rule.seed)) {
      const content = parse(row.content_json) || {};
      updateDraft.run(
        rule.next.title,
        rule.next.subheading,
        rule.next.description,
        JSON.stringify(rule.contentPatch ? rule.contentPatch(content) : content),
        row.id
      );
    }

    const snap = parse(row.published_snapshot_json);
    if (snap && same(snap as Partial<Text>, rule.seed)) {
      const snapContent = (snap.content as Record<string, unknown>) || {};
      updateSnap.run(
        JSON.stringify({
          ...snap,
          ...rule.next,
          content: rule.contentPatch ? rule.contentPatch(snapContent) : snapContent,
        }),
        row.id
      );
    }
  }

  // Home "capabilities" cards: the seeded summaries were never shown; use the ones visitors see.
  const seededSummaries = [
    'Applied machine learning, generative AI, and agentic reasoning tailored for enterprise workflows.',
    'End-to-end process orchestration that removes repetitive operational bottlenecks.',
    'Hardware-software integration bridging autonomous robotics, sensors, and edge compute.',
    'Continuous experimentation from early scientific hypothesis to testable physical or software prototypes.',
    'Unified cloud platforms, custom enterprise software, and modern mobile experiences.',
  ];
  const shownSummaries = [
    'Practical machine learning and generative AI for enterprise workflows.',
    'Automate repetitive workflows across teams and customer touchpoints.',
    'Smart robotics, drones, and connected devices for real-world work.',
    'Turn research into tested hardware and software prototypes.',
    'Connect cloud platforms, enterprise software, and mobile tools.',
  ];
  const fixCaps = (content: Record<string, unknown> | null): Record<string, unknown> | null => {
    const caps = content?.capabilities;
    if (!Array.isArray(caps) || caps.length !== 5) return null;
    const untouched = caps.every((c, i) => (c as Record<string, unknown>)?.summary === seededSummaries[i]);
    if (!untouched) return null;
    return {
      ...content,
      capabilities: caps.map((c, i) => ({ ...(c as Record<string, unknown>), summary: shownSummaries[i] })),
    };
  };
  const capRow = select.get('home-future-capabilities') as
    | { id: number; content_json: string; published_snapshot_json: string | null }
    | undefined;
  if (capRow) {
    const draft = fixCaps(parse(capRow.content_json));
    if (draft) db.prepare('UPDATE page_sections SET content_json = ? WHERE id = ?').run(JSON.stringify(draft), capRow.id);
    const snap = parse(capRow.published_snapshot_json);
    const snapContent = fixCaps((snap?.content as Record<string, unknown>) || null);
    if (snap && snapContent) updateSnap.run(JSON.stringify({ ...snap, content: snapContent }), capRow.id);
  }
}
