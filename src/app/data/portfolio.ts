export type ProjectCategory = "Security" | "Full-Stack" | "Desktop"

export interface ProjectItem {
  id: string
  n: string
  title: string
  subtitle: string
  category: ProjectCategory
  featured?: boolean
  summary: string
  stack: string[]
  liveUrl?: string
  githubUrl: string
  architecture: string[]
  securityAndDesign: string[]
  highlights: string[]
}

export const IDENTITY = {
  name: "Atharva Somwanshi",
  firstName: "ATHARVA",
  lastName: "SOMWANSHI",
  handle: "AS/26",
  title: "Computer Science Engineer",
  location: "Mumbai, India",
  summary:
    "Computer Science Engineering undergraduate at SFIT (9.24 CGPA) & BS Data Science student at IIT Madras — building scalable software systems, intelligent AI workflows, and end-to-end web & desktop applications.",
  email: "somwanshiatharva7@gmail.com",
  phone: "+91 9922156494",
  github: "https://github.com/Atharva2636",
  linkedin: "https://linkedin.com/in/atharva-somwanshi",
  livePortfolio: "https://atharvasomwanshi.vercel.app",
  availability: "Open to 2026 Internships",
} as const

export const HERO_STATS = [
  { value: "9.24", label: "B.Tech CSE · SFIT" },
  { value: "7.00", label: "BS Data Sci · IIT-M" },
  { value: "DAST", label: "Security Tooling" },
  { value: "E2E", label: "Full-Stack Systems" },
] as const

export interface EducationEntry {
  institution: string
  short: string
  degree: string
  period: string
  cgpa: string
  cgpaNote?: string
  breakdown?: string
}

export const EDUCATION: EducationEntry[] = [
  {
    institution: "St. Francis Institute of Technology (SFIT), Mumbai",
    short: "SFIT, Mumbai",
    degree: "B.Tech, Computer Engineering",
    period: "2024 – 2028 Expected",
    cgpa: "9.24 / 10",
    breakdown: "S1: 9.52 | S2: 9.43 | S3: 9.27 | S4: 8.73",
  },
  {
    institution: "Indian Institute of Technology Madras (Online)",
    short: "IIT Madras",
    degree: "BS, Data Science & Applications",
    period: "May 2024 – Present",
    cgpa: "7.00",
    cgpaNote: "Foundation Level",
  },
]

export const PRIOR_ACADEMICS = [
  { label: "JEE Main", value: "86.00%ile" },
  { label: "MHT-CET", value: "93.00%ile" },
  { label: "HSC", value: "83.00%" },
  { label: "SSC", value: "92.80%" },
] as const

export interface ExperienceEntry {
  id: string
  role: string
  organization: string
  period: string
  location: string
  summary: string
  bullets: string[]
  stack: string[]
  liveUrl?: string
  liveLabel?: string
}

export const EXPERIENCE: ExperienceEntry[] = [
  {
    id: "ibm-bharatcares",
    role: "AI Automation & Intelligent Solutions Intern",
    organization: "AICTE IBM SkillsBuild | BharatCares",
    period: "Jun – Jul 2026",
    location: "Remote · India",
    summary:
      "Designed automated AI workflows for real-world problem statements using IBM watsonx Assistant, Python, and agentic AI patterns.",
    bullets: [
      "Designed automated AI workflows for real-world problem statements using IBM watsonx Assistant, Python, and agentic AI patterns.",
      "Completed and submitted the final capstone project.",
    ],
    stack: ["IBM watsonx Assistant", "Python", "Agentic AI", "Workflow Automation"],
  },
  {
    id: "inamigos",
    role: "Web Development Intern",
    organization: "InAmigos Foundation",
    period: "May – Jun 2026",
    location: "Remote · India",
    summary:
      "Built and shipped a responsive public web interface for InAmigos Foundation, deployed live on Netlify.",
    bullets: [
      "Shipped a responsive web interface live on Netlify tailored for desktop and mobile visitors.",
      "Structured clean semantic markup, accessible navigation, and responsive layout grids for foundation initiatives.",
    ],
    stack: ["HTML5", "CSS3", "JavaScript", "Netlify"],
    liveUrl: "https://amigostask1.netlify.app",
    liveLabel: "amigostask1.netlify.app",
  },
]

export const PROJECTS: ProjectItem[] = [
  {
    id: "athutorsoc",
    n: "01",
    title: "AthutorSOC",
    subtitle: "DAST Security Scanner",
    category: "Security",
    featured: true,
    summary:
      "Dynamic Application Security Testing (DAST) engine running asynchronous vulnerability scans against live targets with zero mocked results.",
    stack: ["Python", "FastAPI", "React"],
    githubUrl: "https://github.com/Atharva2636",
    architecture: [
      "Asynchronous scanning orchestrator built on FastAPI to dispatch non-blocking HTTP probes against live target endpoints.",
      "Pluggable probe interface allowing independent security checks to execute concurrently across the FastAPI scanning pipeline.",
      "Live React dashboard consuming scan streams to render findings, severity, and target diagnostics in real time.",
    ],
    securityAndDesign: [
      "100% live-target execution — zero mocked, canned, or static placeholder findings.",
      "Isolated probe modules for clean extension of new vulnerability checks without coupling to the API router.",
      "Structured error and timeout handling across async target requests to prevent scanner stalls.",
    ],
    highlights: [
      "Async FastAPI probe pipeline",
      "Real-time React findings dashboard",
      "Custom pluggable DAST probes",
    ],
  },
  {
    id: "travello",
    n: "02",
    title: "Travello",
    subtitle: "E-Ticketing MVP",
    category: "Full-Stack",
    featured: true,
    summary:
      "End-to-end e-ticketing platform for 4 Mumbai attractions (Sanjay Gandhi National Park, CSMVS Museum, Global Vipassana Pagoda, Gandhi Dhar) deployed across Vercel, Render, and Supabase.",
    stack: ["Node.js", "Express 5", "React", "Vite", "Tailwind", "PostgreSQL", "Prisma"],
    liveUrl: "https://travello.site",
    githubUrl: "https://github.com/Atharva2636",
    architecture: [
      "Split-stack deployment: React + Vite + Tailwind frontend on Vercel, Express 5 + Node.js API on Render, and PostgreSQL managed on Supabase via Prisma ORM.",
      "Supports end-to-end ticket booking and lifecycle tracking for Sanjay Gandhi National Park, CSMVS Museum, Global Vipassana Pagoda, and Gandhi Dhar.",
      "Automated transactional email pipeline via Resend delivering verification links and QR-coded HTML e-tickets.",
    ],
    securityAndDesign: [
      "Stateless JWT authentication paired with bcryptjs password hashing, Resend email verification, and strict USER/ADMIN role-gated routes.",
      "Server-side Razorpay payment verification (test mode) using cryptographic HMAC-SHA256 signature validation before ticket minting.",
      "Camera and manual QR scanner workflow validating ticket expiry and atomically flipping ticket state from ACTIVE → USED.",
    ],
    highlights: [
      "HMAC-SHA256 Razorpay verification",
      "QR e-tickets via Resend + scanner",
      "Stateless JWT + USER/ADMIN RBAC",
    ],
  },
  {
    id: "karyasetu",
    n: "03",
    title: "Karyasetu Web",
    subtitle: "Web Application",
    category: "Full-Stack",
    summary:
      "Launched a functional, responsive web application for Karyasetu deployed on Vercel.",
    stack: ["Web", "Vercel"],
    liveUrl: "https://setukarylay.vercel.app",
    githubUrl: "https://github.com/Atharva2636",
    architecture: [
      "Responsive web frontend structured for fast page loads and clean cross-device layout adaptation.",
      "Continuous production deployment configured on Vercel.",
    ],
    securityAndDesign: [
      "Responsive viewport sizing with accessible contrast and clear navigation hierarchy.",
      "Production HTTPS delivery via Vercel edge network.",
    ],
    highlights: [
      "Live production deployment on Vercel",
      "Mobile & desktop responsive layout",
    ],
  },
  {
    id: "amigos-web",
    n: "04",
    title: "Amigos Foundation Web",
    subtitle: "Web Interface",
    category: "Full-Stack",
    summary:
      "Delivered and deployed the responsive InAmigos Foundation web interface live on Netlify.",
    stack: ["Web", "Netlify"],
    liveUrl: "https://amigostask1.netlify.app",
    githubUrl: "https://github.com/Atharva2636",
    architecture: [
      "Responsive web interface crafted during the May–Jun 2026 Web Development Internship at InAmigos Foundation.",
      "Deployed and hosted on Netlify with clean asset delivery and responsive breakpoints.",
    ],
    securityAndDesign: [
      "Semantic HTML structure with mobile-ready navigation and balanced content hierarchy.",
      "Verified live deployment at amigostask1.netlify.app.",
    ],
    highlights: [
      "Shipped during InAmigos Internship",
      "Deployed live on Netlify",
    ],
  },
  {
    id: "product-management",
    n: "05",
    title: "Product Management Software",
    subtitle: "Desktop App",
    category: "Desktop",
    summary:
      "Modular OOP Java Swing inventory and product record manager with JSON persistence and Mermaid class diagram architecture.",
    stack: ["Java", "Swing", "JSON"],
    githubUrl: "https://github.com/Atharva2636",
    architecture: [
      "Desktop Swing GUI decoupled from domain models and JSON serialization layers.",
      "System architecture documented with Mermaid class diagrams mapping entities, services, and persistence boundaries.",
    ],
    securityAndDesign: [
      "Encapsulated OOP models enforcing valid inventory state transitions and structured JSON read/write persistence.",
      "Desktop application — source and architecture available on GitHub.",
    ],
    highlights: [
      "Modular OOP Java Swing UI",
      "JSON file-backed persistence",
      "Mermaid class diagram architecture",
    ],
  },
  {
    id: "online-quiz",
    n: "06",
    title: "Online Quiz Platform",
    subtitle: "Desktop App",
    category: "Desktop",
    summary:
      "OOP quiz platform where admins author and manage quizzes while students participate live with automated scoring.",
    stack: ["Java", "OOP"],
    githubUrl: "https://github.com/Atharva2636",
    architecture: [
      "Object-oriented Java design separating Admin quiz authoring workflows from Student live participation sessions.",
      "Automated evaluation engine computing scores immediately upon quiz completion.",
    ],
    securityAndDesign: [
      "Clear role separation between Admin management actions and Student assessment flows.",
      "Desktop application — source available on GitHub.",
    ],
    highlights: [
      "Admin authoring & Student modes",
      "Automated real-time scoring",
      "Clean OOP separation of concerns",
    ],
  },
  {
    id: "clickme",
    n: "07",
    title: "ClickMe",
    subtitle: "Interactive Reflex Game",
    category: "Desktop",
    summary:
      "Event-driven reflex-testing desktop game using random-coordinate target spawning and state-managed scoring loops.",
    stack: ["Python", "Tkinter"],
    githubUrl: "https://github.com/Atharva2636",
    architecture: [
      "Tkinter canvas event loop handling pointer hit-testing, coordinate randomization, and frame/timer updates.",
      "State-managed game loop tracking active score, target repositioning, and round lifecycle.",
    ],
    securityAndDesign: [
      "Bounds-checked random coordinate generation so targets never spawn clipped outside the playable viewport.",
      "Desktop application — source available on GitHub.",
    ],
    highlights: [
      "Event-driven Tkinter loop",
      "Random-coordinate target spawning",
      "State-managed scoring",
    ],
  },
]

export interface SkillGroup {
  id: string
  category: string
  items: string[]
}

export const SKILL_GROUPS: SkillGroup[] = [
  {
    id: "languages",
    category: "Languages",
    items: ["Python", "Java", "JavaScript", "SQL", "C", "HTML5", "CSS3"],
  },
  {
    id: "web-backend",
    category: "Web & Backend",
    items: ["React", "FastAPI", "Node.js/Express", "Vite", "Tailwind", "PostgreSQL", "Prisma", "Supabase"],
  },
  {
    id: "desktop-ds",
    category: "Desktop & Data Science",
    items: ["Tkinter", "Java Swing", "Logistic Regression", "Decision Trees", "PCA"],
  },
  {
    id: "tools-cloud",
    category: "Tools & Cloud",
    items: ["Git", "GitHub", "AWS IAM", "Vercel", "Netlify", "Render", "Razorpay", "Resend", "AutoCAD", "Canva"],
  },
]

export interface CertificationItem {
  title: string
  issuer: string
  date?: string
  badge?: string
}

export const CERTIFICATIONS: CertificationItem[] = [
  {
    title: "Build Your Own AI Agents Using LLMs, LangChain & Agentic AI",
    issuer: "HCL GUVI",
    date: "Dec 2026",
  },
  {
    title: "Skill Quest: Generative AI Literacy",
    issuer: "Simplilearn",
    date: "Nov 2026",
    badge: "100% Score",
  },
  {
    title: "Make Agentic AI Work for You",
    issuer: "IBM SkillsBuild",
    date: "Jun 2026",
  },
  {
    title: "Introduction to Intelligent Virtual Agents with IBM watsonx Assistant",
    issuer: "IBM",
    date: "Jun 2026",
  },
  {
    title: "Python Developer Program & Python Intermediate Developer Program",
    issuer: "Sololearn",
  },
  {
    title: "Java Programming for Beginners",
    issuer: "Simplilearn",
  },
  {
    title: "Node.js Workshop Participant",
    issuer: "CODEX-SFIT",
  },
]

export interface LeadershipItem {
  title: string
  tag: string
  detail: string
}

export const LEADERSHIP: LeadershipItem[] = [
  {
    title: "Treasurer, School Student Council",
    tag: "Governance",
    detail: "Managed council funds, budgeted resources, and organized the Class 10 Send-Off.",
  },
  {
    title: "Volleyball",
    tag: "Athletics",
    detail: "Represented SFIT at the SFIMAR Borivali Open; competed at U-14 (District) and U-17 (Taluka) levels.",
  },
  {
    title: "Science Olympiad",
    tag: "Honors",
    detail: "Silver and Bronze medalist.",
  },
  {
    title: "Event & Logistics Management",
    tag: "Operations",
    detail: "Planned itineraries, transport, and logistics for large group trips.",
  },
]
