export const profile = {
  name: "Ferciano Wirawan",
  role: "Developer",
  tagline: "Building things. Learning along the way.",
  location: "Tangerang, Banten",
  school: "",
  major: "",
  year: "",
  bio: [
    "I'm Ferciano, a developer based in Tangerang, Banten. This is where I share the things I build and what I learn along the way.",
  ],
  email: "ferciano6@gmail.com",
  socials: {
    github: "https://github.com/FzRaichu",
    linkedin: "https://www.linkedin.com/in/ferciano-wirawan/",
    instagram: "https://www.instagram.com/fercianow/",
  },
  resumeUrl: "",
};

// Technologies verified in this repository; this is not a proficiency claim.
export const skills = [
  { category: "Language", items: ["TypeScript"] },
  { category: "Interface", items: ["React", "Next.js", "Tailwind CSS"] },
  { category: "Motion & 3D", items: ["Three.js", "React Three Fiber", "Motion"] },
];

export type Project = {
  slug: string;
  title: string;
  summary: string;
  description: string;
  problem: string;
  approach: string;
  learnings: string;
  tags: string[];
  github?: string;
  live?: string;
  featured?: boolean;
  sample?: boolean;
  openGithubOnClick?: boolean;
  thumbnail?: { src: string; alt: string };
};

// Safe public seed for the planned persistent content layer.
export const projects: Project[] = [
  {
    slug: "agriroute",
    title: "AgriRoute",
    summary: "A logistics platform connecting farmers, drivers, and coordinators for shared produce deliveries.",
    description: "AgriRoute explores more efficient agricultural deliveries through a Flutter mobile app and a coordinating admin panel backed by Supabase.",
    problem: "Coordinate produce deliveries across farmers, drivers, and logistics coordinators.",
    approach: "A Flutter and Dart app uses Supabase for its backend, with maps and routing tools for delivery flows.",
    learnings: "Bringing several logistics roles into one experience calls for clear handoffs and readable route information.",
    tags: ["Flutter", "Dart", "Supabase"],
    github: "https://github.com/FzRaichu/AgriRoute",
    openGithubOnClick: true,
    featured: true,
    thumbnail: {
      src: "/projects/agriroute.svg",
      alt: "Illustrated concept preview of AgriRoute's agricultural delivery routes",
    },
  },
  {
    slug: "olap-field",
    title: "OLAP-FIeLD",
    summary: "FreshLink matches produce sellers with buyers using distance and freshness rules.",
    description: "A Garuda Hacks team project where farmers list produce and businesses find stock that can arrive fresh. The repository documents a working Rust API and a frontend still being connected.",
    problem: "Help businesses discover fresh produce that can reach them before its shelf life runs out.",
    approach: "A rule-based matching engine in Rust uses PostgreSQL and PostGIS for distance, with a Next.js and TypeScript interface in progress.",
    learnings: "Deterministic freshness rules make the matching decision explainable while the frontend evolves.",
    tags: ["Next.js", "TypeScript", "Rust", "PostGIS"],
    github: "https://github.com/FzRaichu/OLAP-FIeLD",
    openGithubOnClick: true,
    featured: true,
    thumbnail: {
      src: "/projects/olap-field.svg",
      alt: "Illustrated concept preview of FreshLink's produce freshness matching",
    },
  },
  {
    slug: "ferciano-portfolio",
    title: "Ferciano Portfolio",
    summary: "An evolving portfolio built as a space-themed journey through my work.",
    description: "This in-development portfolio brings my introduction, toolkit, projects, and contact into one responsive space experience. It uses a continuous Three.js scene and a project gallery.",
    problem: "Give visitors a clear way to discover who I am, what I build, and how to reach me.",
    approach: "Built with Next.js, React, TypeScript, Tailwind CSS, Three.js, React Three Fiber, and Motion. The site includes native scrolling, responsive navigation, and reduced-motion support.",
    learnings: "The project is still in progress. Building a continuous scene alongside readable, accessible content has shaped the interaction design.",
    tags: ["Next.js", "TypeScript", "Three.js", "React"],
    github: "https://github.com/FzRaichu/Portofolio",
    featured: true,
    thumbnail: {
      src: "/projects/ferciano-portfolio.svg",
      alt: "Illustrated preview of Ferciano Portfolio with its warm space theme and project gallery",
    },
  },
];

export const funFacts = [
  "You can find me on Instagram as @fercianow.",
  "This portfolio has a terminal. Type help and have a look around.",
];

export const nowPlaying = {
  song: "",
  artist: "",
};

export const githubUsername = "FzRaichu";
