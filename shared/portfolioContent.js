export const personal = {
  name: 'Abhay Pratap Singh Rajawat',
  firstName: 'Abhay',
  initials: 'APSR',
  designation: 'Full Stack Developer · Software Engineer · AI Application Developer',
  roles: [
    'Full Stack Developer',
    'Software Engineer',
    'AI Application Developer',
  ],
  location: 'Vadodara, Gujarat, India',
  email: 'chhotuhirapura@gmail.com',
  phone: '+91 9329341756',
  phoneHref: 'tel:+919329341756',
  degree: 'Bachelor of Technology in Computer Science and Engineering',
  university: 'Parul University, Vadodara',
  academicDuration: '2023 – 2027',
  cgpa: '7.51',
  class10: '72.8%',
  class12: '75.8%',
  availability: 'Open to internships and full-time software development opportunities',
  headline: 'I build intelligent software and digital experiences that solve real-world problems.',
  shortBio:
    'Computer Science undergraduate and Full Stack Developer building intelligent, scalable and user-focused applications.',
  summary:
    'Computer Science undergraduate and Full Stack Developer passionate about building intelligent, scalable and user-focused applications. Experienced in full-stack web development, responsive interfaces, backend APIs, database operations and AI-powered applications.',
  resumeUrl: '/Abhay_Updated_Resume.pdf',
  profileImage: '/profile.png',
  profileImageWebp: '/profile.webp',
  siteUrl: 'https://apsrr.netlify.app/',
};

export const socials = [
  {
    name: 'GitHub',
    handle: '@abhayhirapura',
    href: 'https://github.com/abhayhirapura',
    icon: 'github',
  },
  {
    name: 'LinkedIn',
    handle: 'abhay-pratap-singh-rajawat',
    href: 'https://www.linkedin.com/in/abhay-pratap-singh-rajawat-571aa8283/',
    icon: 'linkedin',
  },
  {
    name: 'LeetCode',
    handle: 'algocraft4169',
    href: 'https://leetcode.com/u/algocraft4169/',
    icon: 'leetcode',
  },
  {
    name: 'Codolio',
    handle: 'abhayheerapura',
    href: 'https://codolio.com/profile/abhayheerapura',
    icon: 'codolio',
  },
  {
    name: 'Email',
    handle: 'chhotuhirapura@gmail.com',
    href: 'mailto:chhotuhirapura@gmail.com',
    icon: 'mail',
  },
  {
    name: 'Phone',
    handle: '+91 9329341756',
    href: 'tel:+919329341756',
    icon: 'phone',
  },
];

export const projects = [
  {
    slug: 'framenex-ai',
    name: 'FrameNex AI',
    category: 'AI-Powered Video Editing Platform',
    status: 'In Development',
    year: '2026',
    tagline: 'Intelligent editing workflows for a timeline-first video studio.',
    description:
      'An AI-powered video editing platform focused on intelligent editing workflows, timeline-based editing, media processing and automation.',
    longDescription:
      'FrameNex AI explores how AI can sit inside a real editing timeline instead of beside it. The product direction combines transcript-aware editing, assisted cuts and automated media processing with a timeline-first workspace.',
    tech: ['React', 'Node.js', 'Express.js', 'MongoDB', 'AI APIs', 'Media Processing'],
    accent: 'amber',
    liveUrl: null,
    githubUrl: null,
    screenshot: null,
    implemented: [
      'Product concept, editing workflow and information architecture',
      'Timeline-based editing interface direction',
      'Planned AI-assisted editing pipeline documented',
    ],
    planned: [
      'Transcript-based editing and text-to-cut workflow',
      'AI-assisted rough cuts and scene detection',
      'Media processing and preview/export pipeline',
      'Intelligent automation for repetitive editing tasks',
    ],
    problem:
      'Video editing tools often force editors to choose between precise timeline control and AI automation. AI features frequently live in separate panels that are disconnected from the actual edit.',
    solution:
      'FrameNex AI is being designed around a timeline-first workspace with AI actions that operate directly on the edit — transcripts, cuts, clips and exports — so assistance stays grounded in the timeline context.',
    architecture: [
      'React frontend with a timeline-first editing workspace',
      'Node.js and Express API layer for projects and media jobs',
      'MongoDB for project, timeline and media metadata',
      'AI service integration planned for editing assistance',
      'Media processing pipeline planned for preview and export',
    ],
    contribution:
      'Product design, full-stack architecture and the direction of the AI-assisted editing workflow. This project is in active development and is not deployed.',
    challenges: [
      'Modelling a responsive editing timeline that stays usable on smaller screens',
      'Keeping AI suggestions grounded in timeline state rather than generic output',
      'Designing asynchronous media processing without blocking the editor',
    ],
    limitations: [
      'In development — not deployed and not yet feature-complete',
      'No public repository or live demo has been provided',
      'Export and media pipeline work is still planned',
    ],
    future: [
      'Transcript-driven editing and speaker-aware cuts',
      'Automated b-roll suggestions and scene detection',
      'Collaborative project review and version history',
    ],
    statusNote:
      'Status is intentionally marked In Development. No live demo or repository link is shown because none has been provided.',
  },
  {
    slug: 'prepnexx',
    name: 'PrepNexx',
    category: 'AI Interview Preparation Platform',
    status: 'Live',
    year: '2026',
    tagline: 'An AI career accelerator for interviews, resumes and placement prep.',
    description:
      'An AI-powered interview preparation platform featuring technical interview practice, AI-generated evaluation, coding exercises and candidate performance tracking.',
    longDescription:
      'PrepNexx is a broad AI career-preparation ecosystem built as a Next.js frontend, an Express API and MongoDB Atlas. Modules span resume analysis, voice and video mock interviews, personalized roadmaps, aptitude practice, company tracks, coding contests and peer interview rooms.',
    tech: [
      'Next.js',
      'React',
      'Node.js',
      'Express.js',
      'MongoDB Atlas',
      'Clerk',
      'Groq AI',
      'WebRTC',
    ],
    accent: 'violet',
    liveUrl: 'https://prepnexx.vercel.app/',
    githubUrl: 'https://github.com/abhayhirapura/prepnexx',
    screenshot: null,
    implemented: [
      'AI resume analyzer with ATS scoring and skill-gap feedback',
      'AI voice and video mock interviews with speech recognition',
      'Personalized AI learning roadmap with weekly milestones',
      'Job application tracker and company-specific placement tracks',
      'Coding contests, developer analytics and an AI mentor',
      'Peer-to-peer interview rooms using WebRTC',
    ],
    planned: [],
    problem:
      'Candidates prepare for placements across disconnected tools: one for resumes, another for mock interviews, another for coding practice and another for applications.',
    solution:
      'PrepNexx brings preparation into one ecosystem — resume analysis, adaptive mock interviews, learning roadmaps, coding arenas, company tracks and job tracking share a single candidate experience.',
    architecture: [
      'Next.js frontend with Clerk authentication',
      'Express backend exposing module-based REST APIs',
      'MongoDB Atlas with models per preparation module',
      'Groq for AI evaluation and feedback generation',
      'WebRTC for real-time peer mock interviews',
    ],
    contribution:
      'Contributed to the frontend experience and API integration — connecting AI evaluation, interview flows and preparation modules to backend services. The platform is a multi-module product built as a team effort.',
    challenges: [
      'Keeping many preparation modules coherent under one navigation model',
      'Handling AI evaluation requests with clear loading and failure states',
      'Coordinating speech, media and API state inside live interview flows',
    ],
    limitations: [
      'Some modules depend on third-party AI and media services',
      'Peer interview quality depends on browser WebRTC support',
    ],
    future: [
      'Deeper analytics across all preparation modules',
      'More company-specific question banks and evaluation rubrics',
    ],
    statusNote: 'Live application and public repository are available and were checked.',
  },
  {
    slug: 'khushi-kirana',
    name: 'Khushi Kirana',
    category: 'Full Stack Grocery E-commerce Platform',
    status: 'Live',
    year: '2025',
    tagline: 'A modern neighbourhood grocery store, online.',
    description:
      'A modern grocery e-commerce application designed to provide an accessible digital shopping experience with product browsing, cart, wishlist, authentication and order management.',
    longDescription:
      'Khushi Kirana is a MERN-stack grocery storefront. Customers browse categories and products, manage a cart and wishlist, authenticate, place orders and track them. Separate admin and delivery-partner views support store operations.',
    tech: [
      'React',
      'Vite',
      'Tailwind CSS',
      'Node.js',
      'Express.js',
      'MongoDB',
      'Mongoose',
      'JWT',
    ],
    accent: 'emerald',
    liveUrl: 'https://khushikirana.netlify.app/',
    githubUrl: 'https://github.com/abhayhirapura/khushi-kirana',
    screenshot: null,
    implemented: [
      'Product and category browsing with a responsive storefront',
      'Cart and wishlist flows backed by dedicated APIs',
      'JWT-based customer authentication and protected routes',
      'Order creation and order tracking views',
      'Admin dashboard and delivery-partner dashboard',
    ],
    planned: [],
    problem:
      'Local grocery stores need an accessible online storefront that is simple for customers and operable for a small team.',
    solution:
      'A full-stack storefront with clear customer flows for discovering products, building a basket and placing orders, plus operational dashboards for admin and delivery staff.',
    architecture: [
      'React + Vite + Tailwind storefront on Netlify',
      'Express REST API with controller and route separation',
      'MongoDB models for users, products, categories, carts, wishlists and orders',
      'JWT authentication middleware for protected endpoints',
      'Razorpay integration present in the backend payment routes',
    ],
    contribution:
      'Designed and built the full-stack application — data models, REST APIs, authentication middleware, customer storefront and operational dashboards.',
    challenges: [
      'Keeping cart and order state consistent across authentication states',
      'Building an approachable storefront that still handles operational complexity',
    ],
    limitations: [
      'Razorpay payment routes exist in the codebase, but end-to-end payment completion was not independently verified',
      'Live ordering depends on the deployed backend and MongoDB availability',
    ],
    future: [
      'End-to-end payment verification and order notifications',
      'Inventory alerts and delivery time estimates',
    ],
    statusNote:
      'Live application and public repository are available. Payment completion is not claimed as verified.',
  },
  {
    slug: 'rosternex',
    name: 'RosterNex',
    category: 'Smart Roster Management System',
    status: 'Live',
    year: '2026',
    tagline: 'Constraint-aware scheduling for D2C operations teams.',
    description:
      'A full-stack roster management platform for constraint-aware scheduling, conflict resolution, workflow approvals and operational dashboards.',
    longDescription:
      'RosterNex is a production-quality scheduling platform for D2C brand operations pods. It turns staffing rules, availability, leave, skills and capacity into explainable roster recommendations, then guides teams through conflict resolution, review and publication.',
    tech: ['React', 'TypeScript', 'Vite', 'Tailwind CSS', 'Node.js', 'Express.js', 'MongoDB', 'Mongoose', 'Zod', 'JWT', 'Playwright'],
    accent: 'violet',
    liveUrl: 'https://rosternex.vercel.app/',
    githubUrl: 'https://github.com/abhayhirapura/RosterNex',
    screenshot: null,
    implemented: [
      'Constraint-aware scheduling engine with staffing, skills, availability, leave and capacity rules',
      'Company, pod, brand, process and employee roster views',
      'Conflict center with severity, explanations and backup recommendations',
      'Draft, review, approval and publication workflow with version history and audit log',
      'Role-based access for operations managers, pod leads and employees',
      'CSV export, holidays, weekend shading and interactive roster editing',
    ],
    planned: [],
    problem:
      'Operations teams need rosters that respect staffing rules, employee availability, skills, leave, capacity and shift constraints without hiding uncovered work or forcing manual spreadsheet reconciliation.',
    solution:
      'RosterNex separates calendar expansion, eligibility, assignment, validation and repair recommendations so teams can generate a roster, understand every conflict and publish an auditable schedule.',
    architecture: [
      'React and TypeScript client with TanStack Query, React Router and Tailwind CSS',
      'Express and TypeScript API with server-side validation and JWT authentication',
      'MongoDB with Mongoose models for employees, pods, rules, rosters, conflicts and audit history',
      'Deterministic scheduling engine with independent validation and backup ranking',
      'Playwright, Vitest and Supertest coverage across UI, API and scheduling logic',
    ],
    contribution:
      'Built the full-stack scheduling product, including the constraint-aware engine, API boundaries, dashboards, role-based access, conflict workflows, persistence and deployment setup.',
    challenges: [
      'Keeping scheduling decisions explainable when multiple constraints compete',
      'Separating generated recommendations from human approvals and exception repairs',
      'Maintaining roster integrity through review, publication, reopening and version history',
    ],
    limitations: [
      'Scheduling quality depends on accurate operating rules, employee availability and staffing inputs',
      'The free hosting tier can introduce a cold-start delay after inactivity',
    ],
    future: [
      'More targeted repair scenarios for availability and preference exceptions',
      'Expanded browser coverage for leave requests through publication',
    ],
    statusNote: 'Live application and public repository are available and were checked.',
  },
  {
    slug: 'vivamate-ai',
    name: 'VivaMate AI',
    category: 'AI-Powered Academic Viva Preparation Platform',
    status: 'Live',
    year: '2026',
    tagline: 'A voice-first viva examiner that scores, adapts and coaches.',
    description:
      'An AI-powered academic preparation application designed to help students prepare for viva examinations through realistic, voice-based practice.',
    longDescription:
      'VivaMate AI runs a realistic oral exam: it speaks questions aloud, listens to spoken answers, scores them on five rubric dimensions with Gemini, adapts the next question to performance and produces a personalised revision report.',
    tech: [
      'React',
      'Vite',
      'React Router',
      'Node.js',
      'Express.js',
      'MongoDB Atlas',
      'Google Gemini',
      'Web Speech API',
      'Recharts',
      'Zod',
    ],
    accent: 'sky',
    liveUrl: 'https://viva-mate-ai-two.vercel.app/',
    githubUrl: 'https://github.com/abhayhirapura/VivaMate-AI',
    screenshot: null,
    implemented: [
      'Voice-first viva sessions with TTS questions and speech recognition answers',
      'Five-dimension scoring rubric generated with Gemini structured output',
      'Adaptive question difficulty based on the previous answer score',
      'Personalised final report with strengths, weak concepts and a revision plan',
      'Session history and analytics with score trends and skill charts',
      'English, Hindi and Hinglish recognition support',
    ],
    planned: [],
    problem:
      'Students have no realistic way to practise oral examinations. Text chatbots lack voice interaction, and none adapt difficulty or produce rubric-scored revision reports.',
    solution:
      'A voice-first viva room that speaks, listens, scores and adapts — then turns every attempt into a personalised study plan.',
    architecture: [
      'React + Vite client with React Router and Recharts',
      'Express API with Helmet, CORS and rate limiting',
      'Google Gemini via the @google/genai SDK with structured JSON output',
      'Zod re-validation of AI output on the server',
      'MongoDB Atlas persistence for sessions and analytics',
      'Browser Web Speech API for microphone input and text-to-speech',
    ],
    contribution:
      'Built the full-stack application end to end — voice interaction, adaptive scoring flow, Gemini integration, API design, persistence and analytics.',
    challenges: [
      'Reliably parsing and validating structured AI output',
      'Designing adaptive difficulty rules that feel fair across subjects',
      'Supporting voice interaction with a graceful typed fallback',
    ],
    limitations: [
      'Voice recognition quality depends on the browser and microphone',
      'Anonymous session identity is intended for demo use, not production accounts',
    ],
    future: [
      'Authenticated student accounts and class cohorts',
      'Subject-specific question banks and examiner personas',
    ],
    statusNote: 'Live application and public repository are available and were checked.',
  },
];

export const experience = [
  {
    company: 'Deo Byte Pvt. Ltd.',
    role: 'MERN Stack / Full Stack Developer Intern',
    start: '6 May 2026',
    end: '6 July 2026',
    location: 'Vadodara, Gujarat, India',
    type: 'Internship',
    summary:
      'Worked across the MERN stack to build responsive interfaces, integrate REST APIs and support full-stack feature delivery.',
    responsibilities: [
      'Built responsive user interfaces with React.js and reusable component patterns',
      'Developed and connected Node.js and Express.js REST API endpoints',
      'Performed MongoDB operations for application data and feature flows',
      'Integrated frontend views with backend APIs and handled loading and error states',
      'Used version control, debugging and code review workflows to ship features',
      'Collaborated on full-stack development tasks across the application lifecycle',
    ],
    tech: ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'REST APIs', 'Git'],
  },
];

export const education = [
  {
    institution: 'Parul University, Vadodara',
    degree: 'Bachelor of Technology in Computer Science and Engineering',
    duration: '2023 – 2027',
    scoreLabel: 'CGPA',
    score: '7.51',
    coursework: [
      'Data Structures & Algorithms',
      'Object-Oriented Programming',
      'Database Management Systems',
      'Operating Systems',
      'Computer Networks',
      'Software Engineering',
      'Web Development',
      'Artificial Intelligence Fundamentals',
    ],
  },
  {
    institution: 'Class 12th',
    degree: 'Higher Secondary Education',
    duration: 'Completed',
    scoreLabel: 'Percentage',
    score: '75.8%',
    coursework: [],
  },
  {
    institution: 'Class 10th',
    degree: 'Secondary Education',
    duration: 'Completed',
    scoreLabel: 'Percentage',
    score: '72.8%',
    coursework: [],
  },
];

export const skillGroups = [
  {
    id: 'programming',
    name: 'Programming',
    blurb: 'Languages I use to reason about problems and build systems.',
    skills: [
      { name: 'JavaScript', note: 'Primary language for frontend and Node.js services.' },
      { name: 'Java', note: 'Object-oriented programming and data structures practice.' },
      { name: 'Python', note: 'Scripting and AI application experiments.' },
      { name: 'C', note: 'Programming fundamentals and memory concepts.' },
      { name: 'C++', note: 'Data structures and algorithm practice.' },
      { name: 'SQL', note: 'Relational queries and database operations.' },
    ],
  },
  {
    id: 'frontend',
    name: 'Frontend',
    blurb: 'Interfaces that are responsive, accessible and considered.',
    skills: [
      { name: 'React.js', note: 'Component architecture, hooks and state-driven UI.', projects: ['prepnexx', 'khushi-kirana', 'vivamate-ai'] },
      { name: 'HTML5', note: 'Semantic, accessible document structure.', projects: ['khushi-kirana', 'vivamate-ai'] },
      { name: 'CSS3', note: 'Layout, responsive design and motion.', projects: ['khushi-kirana', 'vivamate-ai'] },
      { name: 'Tailwind CSS', note: 'Utility-first design systems.', projects: ['khushi-kirana'] },
      { name: 'Responsive Web Design', note: 'Mobile-first layouts across breakpoints.', projects: ['khushi-kirana', 'vivamate-ai'] },
      { name: 'API Integration', note: 'Connecting frontend flows to real REST APIs.', projects: ['prepnexx', 'vivamate-ai'] },
    ],
  },
  {
    id: 'backend',
    name: 'Backend',
    blurb: 'APIs and services with clear boundaries.',
    skills: [
      { name: 'Node.js', note: 'Server-side JavaScript services.', projects: ['khushi-kirana', 'vivamate-ai'] },
      { name: 'Express.js', note: 'REST API routing and middleware.', projects: ['khushi-kirana', 'vivamate-ai'] },
      { name: 'REST APIs', note: 'Resource-oriented API design and integration.', projects: ['prepnexx', 'khushi-kirana'] },
      { name: 'Authentication', note: 'JWT and session-based auth flows.', projects: ['khushi-kirana'] },
      { name: 'Backend Development', note: 'Controllers, validation and error handling.', projects: ['khushi-kirana', 'vivamate-ai'] },
    ],
  },
  {
    id: 'database',
    name: 'Database',
    blurb: 'Modelling and querying application data.',
    skills: [
      { name: 'MongoDB', note: 'Document modelling with Mongoose.', projects: ['khushi-kirana', 'vivamate-ai', 'prepnexx'] },
      { name: 'SQL', note: 'Relational queries and joins.' },
      { name: 'DBMS', note: 'Normalisation, indexing and transactions.' },
    ],
  },
  {
    id: 'ai',
    name: 'AI',
    blurb: 'AI features grounded in real application workflows.',
    skills: [
      { name: 'Generative AI', note: 'Building features around LLM outputs.', projects: ['prepnexx', 'vivamate-ai'] },
      { name: 'AI API Integration', note: 'Gemini and Groq integration with validation.', projects: ['prepnexx', 'vivamate-ai'] },
      { name: 'Prompt Engineering', note: 'Structured prompts and output schemas.', projects: ['vivamate-ai'] },
    ],
  },
  {
    id: 'tools',
    name: 'Tools',
    blurb: 'The everyday toolkit.',
    skills: [
      { name: 'Git', note: 'Branching, commits and history.' },
      { name: 'GitHub', note: 'Repositories and collaboration.' },
      { name: 'VS Code', note: 'Primary editor and debugging.' },
      { name: 'Postman', note: 'API testing and inspection.' },
      { name: 'Docker', note: 'Container fundamentals.' },
      { name: 'npm', note: 'Dependency and script management.' },
    ],
  },
  {
    id: 'cloud',
    name: 'Cloud & Deployment',
    blurb: 'Getting work into the world.',
    skills: [
      { name: 'AWS Fundamentals', note: 'Core cloud concepts.' },
      { name: 'Netlify', note: 'Frontend deployment.', projects: ['khushi-kirana'] },
      { name: 'Render', note: 'Backend service deployment.' },
      { name: 'Vercel', note: 'Frontend and serverless deployment.', projects: ['prepnexx', 'vivamate-ai'] },
    ],
  },
  {
    id: 'cs',
    name: 'Computer Science',
    blurb: 'Fundamentals behind the code.',
    skills: [
      { name: 'DSA', note: 'Data structures and algorithms.' },
      { name: 'OOP', note: 'Object-oriented design.' },
      { name: 'Operating Systems', note: 'Processes, memory and scheduling.' },
      { name: 'DBMS', note: 'Relational and document databases.' },
      { name: 'Computer Networks', note: 'Protocols and the request lifecycle.' },
      { name: 'Software Engineering', note: 'Design, testing and maintainability.' },
    ],
  },
];

export const stats = [
  { label: 'Featured projects', value: '04', note: 'Shipped and in-development work' },
  { label: 'CGPA', value: '7.51', note: 'B.Tech CSE, Parul University' },
  { label: 'Internship', value: 'MERN', note: 'Deo Byte Pvt. Ltd.' },
  { label: 'Graduating', value: '2027', note: 'Open to full-time roles' },
];

export const faqs = [
  {
    q: 'What kind of roles is Abhay looking for?',
    a: 'Abhay is open to internships and full-time software development roles, especially full-stack, frontend and AI application development positions.',
  },
  {
    q: 'What is Abhay’s strongest technical area?',
    a: 'Full-stack MERN development: React interfaces, Node.js and Express APIs, MongoDB data modelling, and integrating AI services into real application flows.',
  },
  {
    q: 'Where is Abhay studying?',
    a: 'Parul University, Vadodara — B.Tech in Computer Science and Engineering, 2023–2027, with a CGPA of 7.51.',
  },
  {
    q: 'Can I see the resume?',
    a: 'Yes. The updated resume can be viewed and downloaded directly from the Resume section of this portfolio.',
  },
  {
    q: 'How can I contact Abhay?',
    a: 'Use the contact form, email chhotuhirapura@gmail.com, or call +91 9329341756.',
  },
];

export const terminalCommands = [
  'help', 'whoami', 'about', 'skills', 'projects', 'experience', 'education',
  'github', 'linkedin', 'leetcode', 'codolio', 'resume', 'contact', 'theme', 'clear', 'exit',
];
