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
  thumbnail?: { src: string; alt: string };
};

// Safe public seed for the planned persistent content layer.
export const projects: Project[] = [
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
