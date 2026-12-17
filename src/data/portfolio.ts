/**
 * Single source of truth for all site content.
 * Transcribed from the previous hasanmahfuz.site (legacy/index.html).
 * Edit this file to update the site — every component reads from here.
 */
import galleryRaw from "./gallery.json";
import manifest from "./gallery-manifest.json";

export const profile = {
  name: "MD Hasan Mahfuz",
  firstName: "Hasan",
  roles: ["AI Trainer", "Entrepreneur", "AI Consultant"],
  tagline: "Software Entrepreneur · AI Trainer & Consultant · CTO",
  intro:
    "20+ years building enterprise-scale software platforms, SaaS architectures, AI-enabled systems, and telecom-grade digital infrastructure across Bangladesh, Malaysia, Cambodia & beyond.",
  availability: "Available for consulting & AI training",
  location: "Mirpur, Dhaka, Bangladesh",
  email: "mailto:hasan.mahfuz@linkvisionsoft.com",
  emailLabel: "hasan.mahfuz@linkvisionsoft.com",
  phone: "tel:+8801847347832",
  phoneLabel: "+880 1847 347832",
  whatsapp: "https://wa.me/8801847347832",
  linkedin: "https://linkedin.com/in/md-hasan-mahfuz-2805a729/",
  github: "https://github.com/himonmist",
  calendly: "https://calendly.com/himonmist",
  site: "https://hasanmahfuz.site",
};

export const stats = [
  { value: 20, suffix: "+", label: "Years of experience" },
  { value: 1500, suffix: "+", label: "Professionals trained in AI" },
  { value: 25, suffix: "+", label: "Startups mentored" },
  { value: 4, suffix: "", label: "Countries delivered in" },
];

export const navItems = [
  { id: "hero", label: "Home", episode: "00" },
  { id: "about", label: "About", episode: "01" },
  { id: "experience", label: "Experience", episode: "02" },
  { id: "projects", label: "Projects", episode: "03" },
  { id: "training", label: "AI Training", episode: "04" },
  { id: "gallery", label: "Gallery", episode: "05" },
  { id: "academy", label: "Academy", episode: "06" },
  { id: "contact", label: "Contact", episode: "07" },
] as const;

export const about = {
  title: "Technology Leader & Innovation Catalyst",
  paragraphs: [
    "Dynamic Chief Technology Officer with 20+ years of experience leading enterprise-scale software platforms, SaaS product architecture, AI-enabled systems, and telecom-grade digital infrastructure.",
    "Proven expertise in building high-performance engineering teams, delivering large-scale mission-critical systems, and aligning technology strategy with business growth across Telecom, ERP, HRTech, EdTech, and Digital Services sectors.",
    "Active mentor in NASA Space Apps Challenge, BHTPA (World Bank), and JICA-BASIS programs — bridging technology innovation across Bangladesh, Japan, Malaysia, and Europe.",
  ],
  focus: [
    { icon: "arch", title: "Enterprise Architecture", text: "Cloud-ready platforms, API ecosystems, high-availability systems serving millions of users." },
    { icon: "ai", title: "AI & Automation", text: "AI-enabled product development, ML workflows, prompt engineering, and automation transformation." },
    { icon: "saas", title: "SaaS & Product", text: "Full-cycle SaaS product development, from market validation to scalable deployment." },
    { icon: "train", title: "Agile & AI Trainer", text: "JICA-certified TOT for Software Architecture, Agile, Scrum, and AI training programs." },
  ],
};

export interface Role {
  period: string;
  startYear: number;
  company: string;
  title: string;
  text: string;
  highlights?: string[];
}

export const experience: Role[] = [
  {
    period: "Apr 2017 — Present",
    startYear: 2017,
    company: "Link Vision Software Solution",
    title: "Chief Technology Officer (CTO)",
    text: "Leads the full technology direction of the company. Built high-performance engineering teams, implemented Agile methodologies, and delivered mission-critical platforms for Robi Axiata — one of Bangladesh's largest telecom operators. Manages budgets, vendor relationships, and drives automation-driven transformation.",
    highlights: ["Robi HR4U Portal", "Robi Career Portal", "Robi eLearning", "Info360 App", "SIM Manager", "Binge TV Streaming", "Digital Onboarding"],
  },
  {
    period: "Sep 2023 — Jan 2024",
    startYear: 2023,
    company: "Antler · Malaysia",
    title: "Co-Founder & AI/ML Startup Coach",
    text: "Led product strategy and market validation for a SaaS-based design cost estimation platform (DECORION). Provided AI/ML consulting and technical project management for early-stage startup ventures.",
    highlights: ["DECORION SaaS", "Messenger Co AI", "Qwasa AI"],
  },
  {
    period: "Oct 2015 — Mar 2017",
    startYear: 2015,
    company: "Cresittel Co Ltd · Phnom Penh",
    title: "Software Project Manager",
    text: "Managed cross-functional projects for mobile operators in Cambodia. Integrated NGBSS Billing with Selfcare, designed HRIS modules (Time Management, Payroll, Performance Appraisal), and integrated the Smartluy Payment Gateway.",
  },
  {
    period: "Sep 2011 — Sep 2015",
    startYear: 2011,
    company: "Ollo Wireless Internet (BIEL) · Multinet Group",
    title: "Deputy General Manager, IT Software & Billing",
    text: "Oversaw AMDOCS billing integration, LTE billing development, Oracle DBA (11g), USIM registration, CRM, and a suite of in-house applications including Recharge, Revenue, MIS, and Trouble Ticketing systems.",
  },
  {
    period: "Feb 2009 — Sep 2011",
    startYear: 2009,
    company: "M&H Telecom Ltd",
    title: "System Engineer, Billing",
    text: "Administered CBOSS billing software and Oracle 10g database, developed the Rating Engine and Resettlement Management Solution, and led system tuning and performance optimization.",
  },
  {
    period: "May 2008 — Feb 2009",
    startYear: 2008,
    company: "Integrated Service Limited (Sheba Phone)",
    title: "Billing IT & Software Officer",
    text: "Managed EBill and ICAS billing software, developed CRM, Selfcare, and Inventory systems, and handled daily billing operations and CDR mediation.",
  },
  {
    period: "Jan 2007 — May 2008",
    startYear: 2007,
    company: "CCDB (Parbatta)",
    title: "Assistant Programmer",
    text: "Developed and managed software for RNIMP-I & II projects, handled data migration and analytical reporting for Resettlement Action Plans, and coordinated with project teams.",
  },
];

export interface Project {
  no: string;
  title: string;
  client: string;
  text: string;
  stack: string[];
  url?: string;
}

export const projects: Project[] = [
  { no: "01", title: "Robi HR4U Portal", client: "Robi Axiata Limited", text: "Comprehensive HR management portal handling employee self-service, payroll, attendance, and workforce planning for one of Bangladesh's largest telecom companies.", stack: ["ASP.NET", "Oracle DB", "API Integration"] },
  { no: "02", title: "Robi Career Portal", client: "Robi Axiata Limited", text: "End-to-end digital recruitment platform for managing job postings, applicant tracking, and candidate evaluation pipelines at enterprise scale.", stack: ["Web App", "SQL Server", "REST API"], url: "https://www.robicareer.com" },
  { no: "03", title: "Info360 Application", client: "Robi Axiata Limited", text: "360-degree information management and analytics platform providing real-time business intelligence dashboards for operational decision-making.", stack: ["BI Dashboard", "Data Analytics", "Mobile App"] },
  { no: "04", title: "Binge TV Streaming", client: "Robi Axiata — binge.buzz", text: "OTT video streaming platform delivering on-demand and live content to Robi subscribers across Bangladesh with scalable video delivery infrastructure.", stack: ["Streaming", "CDN", "Mobile Apps"], url: "https://binge.buzz" },
  { no: "05", title: "Robi eLearning Platform", client: "Robi Axiata Limited", text: "Corporate learning management system (LMS) for employee training, course management, assessments, and certification tracking at telecom scale.", stack: ["LMS", "Web + Mobile", "SCORM"] },
  { no: "06", title: "Digital Onboarding System", client: "Robi Axiata Limited", text: "Digital SIM registration and customer onboarding web application and mobile app enabling paperless subscriber acquisition and KYC verification.", stack: ["KYC", "Mobile App", "Biometrics API"] },
];

export type TrainingSector = "Medical" | "Government" | "Corporate" | "Academic" | "Mentorship";

export interface Training {
  badge: string;
  title: string;
  org: string;
  when: string;
  detail: string;
  sector: TrainingSector;
  cover?: string;
}

type ManifestEntry = { thumb: string; full: string; ratio: number };
const optimized = manifest as Record<string, ManifestEntry>;
/** Optimized WebP thumbnail for a server photo when available, else the original. */
const img = (f: string) => optimized[`/images/${f}`]?.thumb ?? `/images/${f}`;

export const trainings: Training[] = [
  { badge: "SmartDoc AI", title: "AI Training Program for Doctors", org: "Bangladesh Society of Medicine & Aristo Pharma", when: "20 Aug 2026", detail: "1 day · 65+ doctors from BSM", sector: "Medical", cover: "/assets/smartdoc-2-800.webp" },
  { badge: "HaematoMind AI", title: "AI Training for Haematologists", org: "Dhaka Medical College & Renata Pharma Ltd", when: "24 Sep 2026", detail: "1 day · 40+ doctors from DMC", sector: "Medical", cover: img("DMC-001.jpeg") },
  { badge: "EndoNext AI", title: "AI Training Program for Endocrinologists", org: "Bangladesh Endocrine Society & Popular Pharma Ltd", when: "13 Oct 2026", detail: "1 day · 20+ doctors from BES", sector: "Medical", cover: img("362A3064.JPG") },
  { badge: "OptiMind AI · BMU Batch-01", title: "AI Training Program for Ophthalmologists", org: "Bangladesh Medical University (BMU) & Popular Pharma Ltd", when: "14 Oct 2026", detail: "1 day · 50+ doctors from BMU", sector: "Medical", cover: img("BMU_01.jpeg") },
  { badge: "OptiMind AI · BMU Batch-02", title: "AI Training Program for Ophthalmologists", org: "Bangladesh Medical University (BMU) & Popular Pharma Ltd", when: "15 Oct 2026", detail: "1 day · 50+ doctors from BMU", sector: "Medical", cover: img("BMU_04.jpeg") },
  { badge: "OptiMind AI · NIOH Batch-01", title: "AI Training Program for Ophthalmologists", org: "National Institute of Ophthalmology & Hospital (NIOH) & Popular Pharma Ltd", when: "26 Oct 2026", detail: "1 day · 50+ doctors from NIOH", sector: "Medical", cover: img("DSC_2317.jpg") },
  { badge: "OptiMind AI · NIOH Batch-02", title: "AI Training Program for Ophthalmologists", org: "National Institute of Ophthalmology & Hospital (NIOH) & Popular Pharma Ltd", when: "27 Oct 2026", detail: "1 day · 40+ doctors from NIOH", sector: "Medical", cover: img("DSC_2391.jpg") },
  { badge: "OptiMind AI · CEITC Batch-01", title: "AI Training Program for Ophthalmologists", org: "Chittagong Eye Infirmary & Training Complex (CEITC) & Popular Pharma Ltd", when: "28 Nov 2026", detail: "1 day · Chittagong · 50+ doctors", sector: "Medical", cover: img("ieitc003.jpeg") },
  { badge: "OptiMind AI · CEITC Batch-02", title: "AI Training Program for Ophthalmologists", org: "Chittagong Eye Infirmary & Training Complex (CEITC) & Popular Pharma Ltd", when: "05 Dec 2026", detail: "1 day · Chittagong · 50+ doctors", sector: "Medical", cover: img("ieitc006.jpeg") },
  { badge: "OptiMind AI · DMCH Batch-01", title: "AI Training Program for Ophthalmologists", org: "Dhaka Medical College Hospital (DMCH) & Popular Pharma Ltd", when: "02 Dec 2026", detail: "1 day · 50+ doctors from DMCH", sector: "Medical", cover: img("DMC-01-001.jpeg") },
  { badge: "OptiMind AI · DMCH Batch-02", title: "AI Training Program for Ophthalmologists", org: "Dhaka Medical College Hospital (DMCH) & Popular Pharma Ltd", when: "03 Dec 2026", detail: "1 day · 50+ doctors from DMCH", sector: "Medical", cover: img("DMC-02-001.jpeg") },
  { badge: "NAPD · 30th Batch", title: "AI for Procurement Management", org: "National Academy for Planning & Development (NAPD)", when: "20–21 Sep 2026", detail: "2 days · 50+ government officers from different ministries", sector: "Government", cover: img("AI for Procurement Govt.-01.jpeg") },
  { badge: "NAPD & ADB · 1st Batch", title: "AI Assisted Project Management: From Planning to Execution", org: "Capacity Development Resource Center, Asian Development Bank, Bangladesh Resident Mission", when: "22–23 Jul 2026", detail: "2-day workshop · 60+ government officers", sector: "Government", cover: img("ADB-Govt Officer Training-01.jpeg") },
  { badge: "NAPD & ADB · 2nd Batch", title: "AI Assisted Project Management: From Planning to Execution", org: "Capacity Development Resource Center, Asian Development Bank, Bangladesh Resident Mission", when: "31 Aug – 02 Sep 2026", detail: "3-day workshop · 30+ government officers", sector: "Government", cover: img("AI_PM_NAPD_1_Sept-01.jpeg") },
  { badge: "NAPD · 1st Batch", title: "Generative AI and Leadership", org: "National Academy for Planning & Development (NAPD)", when: "9–13 Aug 2026", detail: "5 days · officers from different ministries", sector: "Government", cover: img("Gen-AI_leadership-01.jpeg") },
  { badge: "BLAST", title: "Practical Applications of AI for NGO Professionals", org: "Bangladesh Legal Aid and Services Trust (BLAST)", when: "26 Nov 2026", detail: "1 day · 50+ NGO professionals", sector: "Corporate", cover: img("blast-001.jpeg") },
  { badge: "ISACA Dhaka Chapter · CPE", title: "AI Powered Leadership: Cybersecurity, Governance, Ethics & Data Privacy", org: "ISACA Dhaka Chapter", when: "31 Oct 2026", detail: "2-hour online session · 50+ professionals", sector: "Corporate", cover: img("ISACA-01.jpeg") },
  { badge: "Popular Pharma PLC", title: "AI Training for Sales — Ophthalmology Department", org: "Popular Pharma PLC", when: "28 Sep 2026", detail: "1-day AI workshop · 35+ sales professionals", sector: "Corporate", cover: img("Popular-001.jpeg") },
  { badge: "Renata Pharma PLC", title: "AI for Sales Productivity & Automation", org: "Renata Pharma PLC", when: "05 Sep 2026", detail: "1-day AI workshop · 75+ sales team members", sector: "Corporate", cover: img("Renata_Sales_AI Training_01.jpeg") },
  { badge: "Opsonin Pharma", title: "PHARMA AI EDGE Workshop — AI Automation", org: "Opsonin Pharma Plant, Barishal", when: "3 batches", detail: "200 participants in total", sector: "Corporate", cover: img("Opsonin-3rd Batch_01.jpeg") },
  { badge: "Malaysia · Penang", title: "AI Role in CSV (Computer System Validation) in Pharmaceuticals", org: "MN Corp & SoftAidTech LAB", when: "2-day workshop", detail: "14 participants (Opsonin, Beacon, BDL Pharma)", sector: "Corporate", cover: img("Team Picture.jpeg") },
  { badge: "MN Corp & SoftAidTech LAB", title: "AI for HR Professionals & Workforce Resilience", org: "MN Corp & SoftAidTech LAB", when: "6 months", detail: "2 batches", sector: "Corporate" },
  { badge: "Kaisen IT Ltd", title: "Software Project Management & AI Foundations", org: "Agile/Scrum PM · AI Automation · Data Engineering", when: "2 years", detail: "Continuous delivery program", sector: "Corporate" },
  { badge: "JICA · BCC · BASIS", title: "Software Architecture Course · Agile 1 & Agile 2", org: "BITM — B-TopSE Program (Training of Trainers)", when: "2025–2026", detail: "5 batches Software Architecture · 2 batches Agile-1", sector: "Academic", cover: img("IMG_5669_Architecture_Batch26.jpg") },
  { badge: "B-TopSE · UFTB", title: "Software Architecture-01", org: "JICA, BCC, BASIS & University of Frontier Technology, Bangladesh (UFTB)", when: "2026", detail: "50 participants", sector: "Academic", cover: img("IMG_1496.jpg") },
  { badge: "Open Source BD", title: "AI Prompt Engineering & Claude/ChatGPT Programming", org: "Open-Source Bangladesh Alliance", when: "1 year", detail: "6 batches", sector: "Academic" },
  { badge: "NASA · ICT Olympiad", title: "Software API Dev, AI, IoT & Algorithms", org: "NASA International Space Apps Challenge", when: "2021 · 2022 · 2024 · 2025", detail: "Mentored 15 teams", sector: "Mentorship", cover: img("NASA Space Challenges 2024 As Mentor.jpg") },
  { badge: "World Bank · BHTPA", title: "Innovation Idea Development Mentor", org: "University Innovation Hub Program (UIHP)", when: "2025", detail: "DEIED Project", sector: "Mentorship", cover: img("Startup Mentorship Train at the University of Chittagong, Bangladesh.jpg") },
];

export const trainingSectors: TrainingSector[] = ["Medical", "Government", "Corporate", "Academic", "Mentorship"];

export const skillGroups = [
  { title: "AI & Data Science", items: ["AI Expert", "Machine Learning", "Data Science", "AI Prompt Engineering", "ChatGPT / Claude", "Automation Workflows", "IoT & Algorithms"] },
  { title: "Architecture & Cloud", items: ["Software Architecture", "SaaS", "Cloud-Ready Systems", "API Ecosystems", "Microservices", "High Availability", "Platform Scalability"] },
  { title: "Programming & Databases", items: ["PHP", "ASP.NET / C#", "Python", "Oracle DBA", "MySQL", "SQL Server", "PL/SQL", "UNIX Shell"] },
  { title: "Project Management", items: ["Agile / Scrum", "PRINCE2 Practitioner", "ITIL V4", "CSM (Scrum Alliance)", "Product Management", "Technical Leadership"] },
  { title: "Telecom & ERP", items: ["AMDOCS Billing", "CBOSS", "LTE Billing", "HRIS / ERP", "1C ERP", "API Integration", "CDR Mediation"] },
  { title: "Leadership & Strategy", items: ["Startup Mentoring", "Team Building", "Budget Management", "Strategic Planning", "Innovation Coaching", "Training of Trainers"] },
];

export const education = [
  { degree: "Masters of Computer Science & Engineering", school: "United International University (UIU)", when: "Graduated June 2021" },
  { degree: "B.Sc in Computer Science & Engineering", school: "Military Institute of Science & Technology (MIST), under Dhaka University", when: "Graduated December 2006" },
];

export const certifications = [
  { name: "Certified ScrumMaster (CSM)", issuer: "Scrum Alliance® · ID 001024706" },
  { name: "PRINCE2 Practitioner", issuer: "PeopleCert & AXELOS · 2019" },
  { name: "PRINCE2 Foundation", issuer: "PeopleCert & AXELOS · 2019" },
  { name: "ITIL V4 Foundation", issuer: "PeopleCert & AXELOS · 2019" },
  { name: "TOT — Software Architecture Course", issuer: "JICA Bangladesh · 3 months, 2024" },
  { name: "TOT — Introduction to Agile Development (B-TopSE Agile-1)", issuer: "JICA, BCC & BASIS · Sep – Nov 2025" },
  { name: "TOT — Agile Product Development (B-TopSE Agile-2)", issuer: "JICA, BCC & BASIS · Dec 2025 – Jan 2026" },
  { name: "TOT — Agile Technical Practice (B-TopSE Agile-3)", issuer: "JICA, BCC & BASIS · Jun – Jul 2026" },
  { name: "CXO Strategy", issuer: "IBA, Dhaka University · Apr – Jun 2021" },
  { name: "UIHP Mentor Pool Development", issuer: "ICT Hi-Tech Park / World Bank · 2025" },
  { name: "Mastering AI Agents Bootcamp: Build Smart Chatbots & Tools", issuer: "Udemy, School of AI · May 2026" },
  { name: "AI Development with Qwen 2.5 & Ollama", issuer: "Udemy, School of AI · May 2026" },
  { name: "Huawei T-Series Storage Development", issuer: "Huawei Technologies · 2017" },
  { name: "Cloud EPC Operation & Maintenance", issuer: "Huawei Technologies · 2017" },
  { name: "AMDOCS Telecom Billing Solution", issuer: "Cresittel Company · 2012" },
  { name: "CBOSS Telecom Billing (Advanced)", issuer: "CBOSS Moscow · 21 days, 2011" },
  { name: "Oracle DBA 9i & 10g Data Guard", issuer: "IBCS Primax Software · 2009–2010" },
  { name: "JICA Software Architecture Evaluation — TOT", issuer: "JICA · Bangladesh" },
  { name: "Agile Coach Series 1–3", issuer: "JICA B-TopSE Program" },
];

export const academy = {
  name: "Mahfuz Academy",
  url: "https://www.mahfuzacademy.site",
  kicker: "Bangladesh's practical AI & tech academy",
  headline: "Learn AI that works at your desk tomorrow.",
  text: "Hands-on programs by MD Hasan Mahfuz — online, in-person or blended. Learn by doing, with daily assignments, proctored quizzes and QR-verifiable certificates.",
  steps: [
    { title: "Register & enroll", text: "Join free courses instantly or pay securely with bKash, Nagad, Rocket or card." },
    { title: "Learn day by day", text: "Videos, PDFs and live or in-person sessions unlock as each day's module opens." },
    { title: "Practice & prove it", text: "Daily assignments marked by the trainer and proctored quizzes." },
    { title: "Get certified", text: "Pass the final quiz to earn a QR-verifiable certificate." },
  ],
  course: {
    title: "AI-Driven Freelancers",
    text: "Build a freelancing career with AI: find your niche, win clients and deliver quality work.",
    meta: ["In-person", "2 months", "Starts 7 Dec 2026", "Beginner", "Free"],
    url: "https://www.mahfuzacademy.site/courses/ai-driven-freelancers",
  },
  links: [
    { label: "All courses", url: "https://www.mahfuzacademy.site/courses" },
    { label: "eBooks", url: "https://www.mahfuzacademy.site/store?kind=ebook" },
    { label: "Verify a certificate", url: "https://www.mahfuzacademy.site/verify" },
    { label: "Corporate training", url: "https://www.mahfuzacademy.site/contact?topic=corporate" },
    { label: "Blog", url: "https://www.mahfuzacademy.site/blog" },
  ],
  join: "https://www.mahfuzacademy.site/register",
};

export const literacyMeter = {
  label: "Test your AI literacy",
  url: "https://ai-literacy-meter.hasanmahfuz.site/",
};

export const galleryCategories = ["training", "achievement", "events", "projects"] as const;
export type GalleryCategory = (typeof galleryCategories)[number];

export interface GalleryItem {
  src: string;
  thumb: string;
  full: string;
  ratio: number;
  caption: string;
  category: GalleryCategory;
}

const extra: { src: string; category: GalleryCategory; caption: string }[] = [2, 8, 6, 7, 3].map((n) => ({
  src: `/assets/smartdoc-${n}-1600.webp`,
  category: "training",
  caption: "SmartDoc AI — AI Training for Doctors, Bangladesh Society of Medicine & Aristo Pharma (20 August 2026)",
}));


export const gallery: GalleryItem[] = [...extra, ...(galleryRaw as { src: string; category: string; caption: string }[])].map((g) => {
  const opt = optimized[g.src.replace(/^\//, "")] ?? optimized[g.src];
  const thumb = g.src.startsWith("/assets/") ? g.src.replace("-1600", "-800") : opt?.thumb ?? g.src;
  return {
    src: g.src,
    thumb,
    full: opt?.full ?? g.src,
    ratio: opt?.ratio ?? 1.5,
    caption: g.caption,
    category: g.category as GalleryCategory,
  };
});
