export const profile = {
  name: "NK",
  firstName: "NK",
  fullName: "Nishant Kumar",
  shortName: "Nishant K.",
  pronouns: "He/Him",
  role: "AI Product Engineer",
  headline:
    "Building AI products · Explaining AI without the hype · YouTube Creator (171K+ Subscribers) · Writing about life, ideas & human nature.",
  thesis: "AI useful with your data, not extractive of it.",
  motto: ["Build.", "Question.", "Ship."],
  location: "Greater Delhi Area, India",
  email: "hello.nishantk@proton.me",
  personalSite: "https://madewithnk.web.app",
  resume: "/NK-Resume.pdf?v=20261205",
  x: "https://x.com/madewithnk",
  github: "https://github.com/DataScyther",
  linkedin: "https://www.linkedin.com/in/madewithnk/",
  instagram: "https://www.instagram.com/madewithnk/",
  youtube: "https://www.youtube.com/@madewithnk",
  reddit: "https://www.reddit.com/user/madewithnk/",
  substack: "https://substack.com/@madewithnk",

  bio: "Hi, I’m NK. I build things with AI, explain technology without the hype, and write from life. Questioning almost everything.",

  focus: [
    "AI Product Engineering",
    "LLMOps & Orchestration",
    "RAG & Agentic Systems",
    "LLM Evaluation & Streaming",
  ],

  topSkills: [
    "LLMOps & Orchestration",
    "RAG & Vector Search",
    "Agentic AI & Tool-Use",
    "LLM Evaluation",
    "TypeScript / React 19",
    "Cloudflare Workers",
    "Writing & Storytelling",
  ],
};

export const stats = [
  { value: "171K+", label: "YouTube subscribers" },
  { value: "81M+", label: "Total channel views" },
];

export const featuredVideo = {
  title: "Why Big Tech Is Secretly Replacing Chatbots",
  url: "https://www.youtube.com/watch?v=f7_jzgV4tRA",
  image: "/images/experience/chatbots-video.webp",
};

export interface Experience {
  area: "videos" | "products" | "teams";
  role: string;
  company: string;
  type?: string;
  period: string;
  location: string;
  mode?: string;
  description: string;
  current?: boolean;
}

export const experiences: Experience[] = [
  {
    area: "teams",
    role: "AI-Native Founder’s Office Intern",
    company: "Stealth AI Startup",
    type: "Internship",
    period: "Oct 2026 to Present",
    location: "Gurugram, Haryana, India",
    mode: "On-site",
    description:
      "Own AI product strategy, LLM and model evaluation, and product engineering priorities alongside the founder while leading online positioning, narrative, and social growth.",
    current: true,
  },
  {
    area: "videos",
    role: "Founder & YouTuber (@madewithnk)",
    company: "YouTube",
    period: "Sep 2022 to Present",
    location: "Greater Delhi Area, India",
    description:
      "Grew an independent AI and technology channel from zero to 171K+ subscribers and 81M+ views by treating content like a product and owning ideation, scripting, editing, and retention-driven iteration without the hype.",
    current: true,
  },
  {
    area: "products",
    role: "Creator & Independent Engineer",
    company: "Jouspace (Open Source · MIT)",
    period: "Sep 2025 to Present",
    location: "Greater Delhi Area, India",
    description:
      "Architected and shipped a privacy-first AI journaling app on Web (PWA) and Android (signed APK) from a single TypeScript codebase. It features 5 SSE-streamed LLM capabilities via NVIDIA NIM on a stateless Cloudflare Workers edge runtime. A 156-test suite gates every build.",
    current: true,
  },
  {
    area: "teams",
    role: "Project Management Intern (Brand & Growth)",
    company: "Pranayuv Technologies Pvt. Ltd.",
    type: "Internship",
    period: "Mar 2026 to Aug 2026",
    location: "Vijayawada, Andhra Pradesh, India",
    mode: "Remote",
    description:
      "Executed patent research on software integration for products, synthesized findings into documented internal reviews, and coordinated cross-department deliverables across a 150-day engagement commended by the Technology Director.",
  },
  {
    area: "teams",
    role: "AI Intern",
    company: "1M1B · IBM SkillsBuild / AICTE",
    type: "Internship",
    period: "Dec 2025 to Jan 2026",
    location: "Greater Delhi Area, India",
    mode: "Remote",
    description:
      "Applied Agentic AI, IBM Granite models, and retrieval-augmented generation (RAG) systems to UN-SDG-aligned problems with hands-on responsible-AI implementation.",
  },
];

export interface Certification {
  title: string;
  issuer: string;
  date?: string;
}

export const certifications: Certification[] = [
  {
    title: "AI Fluency for Builders",
    issuer: "Anthropic",
    date: "Jul 2026",
  },
  {
    title: "Make Agentic AI Work for You",
    issuer: "IBM",
    date: "Jan 2026",
  },
  {
    title: "OCI Certified Generative AI Professional",
    issuer: "Oracle",
    date: "Sep 2025",
  },
  {
    title: "OCI Certified Data Science Professional",
    issuer: "Oracle",
    date: "2025",
  },
  {
    title: "Microsoft Azure AI Essentials",
    issuer: "Microsoft & LinkedIn",
  },
];

export interface Project {
  index: string;
  title: string;
  period: string;
  summary: string;
  highlights: string[];
  stack: string[];
  featured?: boolean;
}

export const projects: Project[] = [
  {
    index: "01",
    title: "Jouspace",
    period: "Sep 2025 to Present",
    summary:
      "A privacy-first, open-source (MIT) AI journaling app for Web (PWA) and Android (APK) built on the thesis: AI useful with your data, not extractive of it.",
    highlights: [
      "Shipped Web (PWA) and signed Android (APK) builds from one TypeScript & React 19 codebase with CI/CD and a 156-test automated suite gating every release",
      "Built 5 LLM-powered capabilities (chat, reflect, insight, summarize, and memory) with SSE token streaming and failure handling for timeouts and interrupted streams",
      "Architected a stateless AI runtime on Cloudflare Workers with no database or server-side retention of entries. It pairs with local-first storage and optional Firebase sync",
      "Isolated model access behind a typed ModelGateway powered by NVIDIA NIM with server-side credentials and request cancellation",
    ],
    stack: [
      "React 19",
      "TypeScript",
      "Capacitor (Android APK)",
      "PWA / Offline",
      "Cloudflare Workers",
      "NVIDIA NIM",
      "Firebase Auth & Sync",
      "SSE Streaming",
      "Vitest (156 Tests)",
    ],
    featured: true,
  },
];

export const education = {
  school: "Dr. A.P.J. Abdul Kalam Technical University",
  degree: "Bachelor of Technology (B.Tech)",
  field: "Computer Science & Engineering (Data Science)",
  period: "Aug 2023 to Mar 2027",
};

function screenshotSources(name: string, fullWidth = 1400) {
  const path = `/images/jouspace/${name}`;
  const image = `${path}-640.webp`;
  return { image, srcSet: `${image} 640w, ${path}-${fullWidth}.webp ${fullWidth}w` };
}

export const flagship = {
  name: "Jouspace",
  website: "https://jouspace-org.web.app/",
  repository: "https://github.com/datascyther/Jouspace",
  role: "Creator & Engineer (MIT)",
  platforms: "Web (PWA) + Android (APK)",
  screenshots: {
    Home: {
      ...screenshotSources("home"),
      alt: "Jouspace home screen showing memory-guided journal suggestions and recent entries",
      caption:
        "Pick up where you left off with recent entries and memory-guided prompts.",
    },
    Memory: {
      ...screenshotSources("memory"),
      alt: "Jouspace memory screen connecting journal entries through recurring themes",
      caption:
        "Follow recurring themes across your journal entries over time.",
    },
    AI: {
      ...screenshotSources("ai"),
      alt: "Jouspace AI screen with selected journal context and suggested reflection questions",
      caption:
        "Choose the exact entries you want to bring into a streamed AI reflection.",
    },
    Journal: {
      ...screenshotSources("journal", 1000),
      alt: "Jouspace journal editor with autosave and custom theme tags",
      caption:
        "Write offline-first in a focused editor with autosave and your own themes.",
    },
  },
};

export const engineeringDecisions = [
  {
    number: "01",
    title: "Local first. Zero server retention.",
    description:
      "The interface reads and writes locally first. Optional Firestore sync mirrors entries in the background using timestamp merges and deletion tombstones, while the AI runtime retains zero entries.",
    path: "src/store/cloudSync.ts",
  },
  {
    number: "02",
    title: "Stateless Cloudflare Workers edge.",
    description:
      "The client supplies selected journal context per request across 5 capabilities (chat, reflect, insight, summarize, memory). Shared modules serve both Express and Cloudflare Workers.",
    path: "worker/src/handler.ts",
  },
  {
    number: "03",
    title: "Typed gateway + 156-test release gate.",
    description:
      "ModelGateway isolates NVIDIA NIM access, SSE streaming, timeouts, and cancellation behind strict types, backed by 156 automated tests gating CI/CD builds.",
    path: "server/gateway/ModelGateway.ts",
  },
];

export const pipeline = [
  {
    name: "Validate",
    detail:
      "Check the request before it reaches the model. Zod schemas bound message history, selected entries, and capability-specific inputs across all 5 AI modes.",
    path: "server/schemas.ts",
    label: "Typed request boundary",
  },
  {
    name: "Context",
    detail:
      "Assemble only the user-selected entries and personalization into request context. There’s no server database or server-side retention.",
    path: "server/context/ContextAssembler.ts",
    label: "Explicit user-chosen context",
  },
  {
    name: "Prompt",
    detail:
      "Build capability-specific instructions (chat, reflect, insight, summarize, memory) through a shared layer running identically in local dev and Cloudflare Workers.",
    path: "server/prompt/PromptAssembler.ts",
    label: "5-capability prompt assembly",
  },
  {
    name: "Model",
    detail:
      "Route completions through a typed ModelGateway backed by NVIDIA NIM. The gateway keeps API keys server-side and handles timeouts and aborts.",
    path: "server/gateway/ModelGateway.ts",
    label: "Provider abstraction & resilience",
  },
  {
    name: "Stream",
    detail:
      "Deliver tokens incrementally via Server-Sent Events (SSE), gracefully handling interrupted streams so reflections feel immediate.",
    path: "server/stream/StreamController.ts",
    label: "Incremental SSE delivery",
  },
];

export type WorkCategory = "Product" | "Videos" | "Writing";
export type WorkAspect = "landscape-3-2" | "classic-5-4" | "portrait-4-5";

export interface WorkItem {
  id: string;
  index: string;
  title: string;
  category: WorkCategory;
  categoryLabel: string;
  description: string;
  period: string;
  aspect: WorkAspect;
  href: string;
  external?: boolean;
  image?: string;
  imageSrcSet?: string;
  imageAlt?: string;
  imageTone?: "monochrome";
  posterTags?: string[];
}

export const workItems: WorkItem[] = [
  {
    id: "jouspace",
    index: "01",
    title: "Jouspace",
    category: "Product",
    categoryLabel: "Open-Source AI App · PWA + Android",
    description:
      "Privacy-first AI journaling app with 5 SSE-streamed LLM capabilities, stateless Cloudflare Workers runtime, and a 156-test suite.",
    period: "Sep 2025 to Present",
    aspect: "landscape-3-2",
    href: "/work/jouspace",
    image: flagship.screenshots.Home.image,
    imageSrcSet: flagship.screenshots.Home.srcSet,
    imageAlt:
      "Jouspace home screen showing memory-guided journal suggestions and recent entries",
  },
  {
    id: "chatbots-video",
    index: "02",
    title: "Why Big Tech Is Secretly Replacing Chatbots",
    category: "Videos",
    categoryLabel: "YouTube · 171K+ Subs / 81M+ Views",
    description:
      "Explaining AI without the hype and examining why conversational wrappers are giving way to embedded, agentic product workflows.",
    period: "@madewithnk",
    aspect: "classic-5-4",
    href: featuredVideo.url,
    external: true,
    image: featuredVideo.image,
    imageAlt: "Thumbnail for Why Big Tech Is Secretly Replacing Chatbots on YouTube",
  },
  {
    id: "substack-writing",
    index: "03",
    title: "Writing on Life, Ideas & Human Nature",
    category: "Writing",
    categoryLabel: "Essays · Substack (@madewithnk)",
    description:
      "Essays drawn from life, questioning almost everything about human nature, ideas, and quiet contradictions.",
    period: "Ongoing",
    aspect: "portrait-4-5",
    href: profile.substack,
    external: true,
    image: "/images/writing-reader-320.webp",
    imageSrcSet: "/images/writing-reader-320.webp 320w, /images/writing-reader-545.webp 545w",
    imageAlt: "A seated figure beside an open book in a landscape of handwritten words",
    imageTone: "monochrome",
  },
];

export const jouspaceTldr =
  "Thesis: AI should be useful with your data, not extractive of it. Jouspace is an open-source (MIT) AI journaling app shipped on Web (PWA) and Android (APK) with local-first storage, zero server-side entry retention on Cloudflare Workers, 5 SSE-streamed LLM capabilities, and 156 automated tests gating every build.";

export const jouspaceComparison = [
  {
    conventional: "Require an account and cloud round-trip before saving",
    jouspace: "Offline-first local storage (PWA + APK); optional Firestore sync",
    why: "Capturing a thought should be instant, private, and work without a network.",
  },
  {
    conventional: "Retain user journals in a backend database for AI features",
    jouspace: "Stateless Cloudflare Workers edge runtime with zero server-side retention",
    why: "AI stays useful with the exact entries you choose, never extractive of your archive.",
  },
  {
    conventional: "Single generic chat box coupled directly to a client SDK",
    jouspace: "5 dedicated LLM modes (chat, reflect, insight, summarize, memory) via typed ModelGateway",
    why: "Keeps NVIDIA NIM credentials server-side with timeout, abort, and interrupted-stream recovery.",
  },
  {
    conventional: "Ship prompt and sync changes manually without guardrails",
    jouspace: "Automated 156-test suite + CI/CD gating signed Android & Web releases",
    why: "Keeps local-cloud conflict resolution and LLM boundaries honest as the app evolves.",
  },
];
