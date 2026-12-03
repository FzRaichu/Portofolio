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
  languages: string[];
  github?: string;
  githubDestination?: "profile" | "repository";
  live?: string;
  featured?: boolean;
  sample?: boolean;
  openGithubOnClick?: boolean;
  thumbnail?: { src: string; alt: string; label?: string };
  motionPreview?: { poster: string; animation: string; alt: string };
};

// Safe public seed for the planned persistent content layer.
export const projects: Project[] = [
  {
    slug: "pawsitive",
    motionPreview: {
      poster: "/projects/motion/pawsitive-poster.webp",
      animation: "/projects/motion/pawsitive.webp",
      alt: "Three floating Pawsitive phones showing nutrition, the pet dashboard, and chat.",
    },
    title: "Pawsitive",
    summary: "Pawsitive turns daily nutrition, walking, and sleep into an approachable health journey.",
    description: "A Garuda Hacks health gamification project. A mascot reflects daily habits, supported by a health status recommender and a lifestyle chatbot.",
    problem: "Make patterns in everyday health habits easier to notice and understand.",
    approach: "An Expo and React Native app tracks daily activity, nutrition, and sleep. A Python FastAPI backend serves the health recommender and chatbot.",
    learnings: "Clear visual feedback can make habit tracking more approachable without presenting it as a medical diagnosis.",
    tags: ["Expo", "React Native", "TypeScript", "FastAPI"],
    languages: ["TypeScript", "Python"],
    github: "https://github.com/FzRaichu/OLAP-FIeLD_Health",
    openGithubOnClick: true,
    featured: true,
    thumbnail: {
      src: "/projects/pawsitive-trio.png",
      alt: "Three tall Pawsitive phone screens showing Food, the happy Home dashboard, and a sample Dr. Whiskers chat",
      label: "DEMO APP SCREENS",
    },
  },
  {
    slug: "sr-exam",
    motionPreview: {
      poster: "/projects/motion/sr-exam-poster.webp",
      animation: "/projects/motion/sr-exam.webp",
      alt: "An exam schedule row lifts out of the SR-Exam coordinator dashboard.",
    },
    title: "SR-Exam",
    summary: "A desktop exam management system for schedules, proctors, and reports.",
    description: "Built for the LC167 technical test, SR-Exam brings student, assistant, coordinator, and subject development workflows into one desktop application.",
    problem: "Coordinate exam schedules, room use, proctor assignments, transactions, and reports across several university roles.",
    approach: "A Tauri desktop app combines a React and TypeScript interface with Rust commands and a Supabase-backed data layer.",
    learnings: "Role-specific screens keep complex exam operations clear for each person involved.",
    tags: ["Tauri", "React", "TypeScript", "Rust"],
    languages: ["TypeScript", "Rust"],
    github: "https://github.com/FzRaichu/LC167-techtest-261",
    openGithubOnClick: true,
    featured: true,
    thumbnail: {
      src: "/projects/sr-exam.png",
      alt: "Screenshot of the SR-Exam coordinator dashboard with example exam schedules",
      label: "DEMO APP SCREENSHOT",
    },
  },
  {
    slug: "agriroute",
    motionPreview: {
      poster: "/projects/motion/agriroute-poster.webp",
      animation: "/projects/motion/agriroute.webp",
      alt: "A delivery route connects checkpoints beside the AgriRoute logistics dashboard.",
    },
    title: "AgriRoute",
    summary: "A logistics platform connecting farmers, drivers, and coordinators for shared produce deliveries.",
    description: "AgriRoute explores more efficient agricultural deliveries through a Flutter mobile app and a coordinating admin panel backed by Supabase.",
    problem: "Coordinate produce deliveries across farmers, drivers, and logistics coordinators.",
    approach: "A Flutter and Dart app uses Supabase for its backend, with maps and routing tools for delivery flows.",
    learnings: "Bringing several logistics roles into one experience calls for clear handoffs and readable route information.",
    tags: ["Flutter", "Dart", "Supabase"],
    languages: ["Dart"],
    github: "https://github.com/FzRaichu/AgriRoute",
    openGithubOnClick: true,
    featured: true,
    thumbnail: {
      src: "/projects/agriroute.png",
      alt: "AgriRoute admin dashboard design reference showing logistics statistics, bookings, and routes",
      label: "SOURCE DESIGN REFERENCE",
    },
  },
  {
    slug: "github-archive",
    motionPreview: {
      poster: "/projects/motion/github-archive-poster.webp",
      animation: "/projects/motion/github-archive.webp",
      alt: "Columns of repository pages and project charts from Ferciano’s GitHub archive.",
    },
    title: "More on GitHub",
    summary: "More experiments, prototypes, and coursework live in my GitHub archive.",
    description: "A wider collection of public work, including Lab-Guard, Hey-Slides, NLP experiments, computer vision, and an HCI redesign.",
    problem: "Keep smaller experiments and class projects discoverable beyond the featured work.",
    approach: "Browse the public repositories and their source material directly on GitHub.",
    learnings: "Each project adds another piece to the ongoing learning process.",
    tags: ["Python", "JavaScript", "Computer Vision", "NLP"],
    languages: ["Python", "JavaScript"],
    github: "https://github.com/FzRaichu?tab=repositories",
    githubDestination: "profile",
    openGithubOnClick: true,
    thumbnail: {
      src: "/projects/github-archive.png",
      alt: "A four by four collage of Ferciano's other public project interfaces, repository pages, and result charts",
      label: "EXPLORE THE ARCHIVE",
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
