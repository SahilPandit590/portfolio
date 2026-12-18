export type Project = {
  id: string;
  name: string;
  category: string;
  color: "apricot" | "caramel" | "accent";
  description: string;
  image: { src: string; alt: string; width: number; height: number };
  links: readonly { label: string; href: string }[];
  note?: string;
};

export const profile = {
  name: "Sahil Pandit",
  email: "sahilpandit590@gmail.com",
  phone: "+91 8639037936",
  location: "Telangana, India",
  github: "https://github.com/SahilPandit590",
  linkedin: "https://www.linkedin.com/in/sahil-pandit-93565a313",
  openSourcePr: "https://github.com/nvbn/thefuck/pull/1615",
};

export const portrait = {
  src: "/images/mascot-seated.webp",
  alt: "Chibi cat-girl mascot sitting in a cozy brown office chair holding a notebook and pen",
  width: 840,
  height: 1080,
};

export const projects: readonly Project[] = [
  {
    id: "codesnipper",
    name: "CodeSnipper",
    category: "Full-Stack Platform",
    color: "apricot",
    description: "Multi-tier code-sharing web app (React, TypeScript, Vite, Tailwind, Monaco Editor) with Express, Prisma, and PostgreSQL (Neon). Supports 6-character snippet IDs, 24-hour expiry, token deletion, 68/68 passing tests, Docker, and Render deployment.",
    image: {
      src: "/images/projects/codesnipper.webp",
      alt: "CodeSnipper TypeScript editor workspace with 6-character snippet ID and 24-hour expiry badge",
      width: 960,
      height: 640,
    },
    links: [
      { label: "Live app", href: "https://codesnipper.site" },
    ],
  },
  {
    id: "zyra",
    name: "Zyra Workforce",
    category: "Workforce Platform",
    color: "caramel",
    description: "Full-stack workforce management platform with separate admin, manager, and employee dashboards, role-based workflows, task tracking, timestamp-based attendance, and Resend email alerts built with Next.js, Prisma, PostgreSQL (Neon), and Docker.",
    image: {
      src: "/images/projects/zyra.webp",
      alt: "Zyra Workforce dashboard showing Admin, Manager, and Employee cards and task workflow progress",
      width: 960,
      height: 640,
    },
    links: [
      { label: "Source", href: "https://github.com/SahilPandit590/zyra" },
    ],
  },
  {
    id: "gpt-transformer",
    name: "GPT Transformer",
    category: "AI & Machine Learning",
    color: "accent",
    description: "Decoder-only GPT-style Transformer (~6.59M parameters) implemented in PyTorch with the GPT-2 tokenizer and WikiText-2 (64-token context window), reducing training loss by ~30% (11.00 to 7.65) across 400 steps.",
    image: {
      src: "/images/projects/transformer.webp",
      alt: "Decoder-only Transformer architecture diagram and training loss curve dropping to 7.65",
      width: 960,
      height: 640,
    },
    links: [],
    note: "PyTorch · 6.59M params · WikiText-2",
  },
];

export const experience = [
  {
    period: "2026 · Open Source",
    title: "TheFuck Contributor",
    place: "nvbn/thefuck · PR #1615",
    detail: "Reproduced and fixed a command-suggestion ranking bug where gitk ranked above git with a two-commit upstream pull request.",
    skills: ["Python", "Git"],
  },
  {
    period: "Nov 2024 – Jul 2028",
    title: "B.Tech in Computer Science",
    place: "JNTUH UCE, Manthani",
    detail: "CGPA 7.64/10 · Coursework in DSA, OOP, DBMS, OS, Networks & ML · Organised a 100+ participant university hackathon.",
    skills: ["TypeScript", "Next.js", "PostgreSQL"],
  },
  {
    period: "Ongoing · Cloud & AI",
    title: "Full-Stack & AWS ML",
    place: "AWS ML Challenge & Builds",
    detail: "Team ranked 3000+ among 80,000+ teams (Python data-cleaning pipeline) alongside Dockerised full-stack builds.",
    skills: ["React", "Docker", "PyTorch"],
  },
] as const;
