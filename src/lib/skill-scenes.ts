// Scene copy lives here so each category can be developed independently.
export const skillScenes = [
  {
    id: "hard", number: "01", title: "Hard Skills",
    subtitle: "From an idea to something that works.",
    words: ["Hard", "Skills."],
    eyebrow: "BUILD / EXPERIMENT / UNDERSTAND",
    description: "Building software. Exploring artificial intelligence. Understanding how the pieces fit together.",
    tags: ["Software development", "Artificial intelligence", "Data & logic"],
    contextLabel: "Where it takes shape",
    context: "Computer Science, an AI major, and hands-on projects across mobile, desktop, and data.",
    artLabel: "Ideas become systems.",
  },
  {
    id: "soft", number: "02", title: "Soft Skills",
    subtitle: "Good work starts with how you work.",
    words: ["Soft", "Skills."],
    eyebrow: "LISTEN / CONNECT / SOLVE",
    description: "Think clearly. Make ideas understandable. Work through problems with the people around you.",
    tags: ["Problem-solving", "Communication", "Working together"],
    contextLabel: "In everyday practice",
    context: "Balancing university, full-time laboratory work, and the process of figuring things out together.",
    artLabel: "Different minds. Shared direction.",
  },
  {
    id: "others", number: "03", title: "Others",
    subtitle: "Beyond work and code.",
    words: ["Beyond", "the code."],
    eyebrow: "MOVE / PLAY / STAY CURIOUS",
    description: "A different kind of practice. On the court, in the gym, or working out the next move.",
    tags: ["Sports & movement", "Games & puzzles", "Curiosity"],
    contextLabel: "Away from the screen",
    context: "Badminton, volleyball, and the gym. Running, table tennis, and a good challenge along the way.",
    artLabel: "Keep moving. Keep exploring.",
  },
] as const;

export type SkillScene = (typeof skillScenes)[number];
