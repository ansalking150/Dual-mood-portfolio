const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export const LINKS = {
  tareeq: "https://tareeq-rouge.vercel.app/",
  pxstore: "https://www.1pxstore.com/",
  globaltex: "https://www.global1tex.com/",
  hegazy: "https://www.hegazytexgroup.com/",
  github: "https://github.com/ansalking150",
  linkedin: "https://www.linkedin.com/in/anas-ahmed-106a33362",
  email: "anaasahmed150@gmail.com",
  mailto: "mailto:anaasahmed150@gmail.com",
} as const;

export const TICKER_ITEMS = [
  "React",
  "Next.js",
  "Tailwind CSS",
  "JavaScript",
  "UI / UX",
  "Leaflet",
  "Git",
  "Arabic-first layouts",
] as const;

export interface ProjectItem {
  id: string;
  kicker: string;
  title: string;
  arabicTitle?: string;
  description: string;
  chips: readonly string[];
  url: string;
  domain: string;
  image: string;
  imageAlt: string;
  featured?: boolean;
}

export const FEATURED_PROJECT: ProjectItem = {
  id: "tareeq",
  kicker: "LEAD PROJECT / PRODUCT",
  title: "Tareeq",
  arabicTitle: "طريق",
  description:
    "An accessibility map of Alexandria. Places, pools, restrooms and parking rated for step-free access, filtered in one tap, with community submissions for spots that are missing. I did the UI/UX and the front-end of the map, the filters and the place cards; the back-end and testing were built by the rest of the team.",
  chips: ["UI / UX", "Front-end", "React", "Leaflet", "Team project"],
  url: LINKS.tareeq,
  domain: "tareeq-rouge.vercel.app",
  image: `${BASE_PATH}/work/tareeq.png`,
  imageAlt: "Tareeq accessibility map of Alexandria showing accessible places and filters",
  featured: true,
};

export const GRID_PROJECTS: readonly ProjectItem[] = [
  {
    id: "pxstore",
    kicker: "CLIENT · ONGOING",
    title: "PX Store",
    description:
      "PlayStation store for Egypt: games, consoles, accessories and subscriptions, priced in EGP and checked out over WhatsApp. Maintained and updated every month since June 2026.",
    chips: ["Client work", "E-commerce", "Ongoing"],
    url: LINKS.pxstore,
    domain: "www.1pxstore.com",
    image: `${BASE_PATH}/work/pxstore.png`,
    imageAlt: "PX Store PlayStation e-commerce homepage for Egypt",
  },
  {
    id: "globaltex",
    kicker: "CLIENT",
    title: "GlobalTex",
    description:
      "Arabic-first production site for a uniform and safety-wear manufacturer, built around 3D and scroll-driven motion.",
    chips: ["Client work", "3D & motion", "Arabic-first"],
    url: LINKS.globaltex,
    domain: "www.global1tex.com",
    image: `${BASE_PATH}/work/globaltex.png`,
    imageAlt: "GlobalTex Arabic-first uniform manufacturer website",
  },
  {
    id: "hegazy",
    kicker: "CLIENT",
    title: "Hegazy Tex",
    description:
      "Bilingual site for an industrial uniform manufacturer: catalogue, capabilities, company profile PDF and quote requests.",
    chips: ["Client work", "Bilingual", "Catalogue"],
    url: LINKS.hegazy,
    domain: "www.hegazytexgroup.com",
    image: `${BASE_PATH}/work/hegazy.png`,
    imageAlt: "Hegazy Tex bilingual industrial uniform manufacturer site",
  },
];

export const STACK_COLUMNS = [
  {
    heading: "LANGUAGES",
    items: ["JavaScript", "HTML & CSS", "Python basics"],
  },
  {
    heading: "FRAMEWORK & UI",
    items: ["React", "Next.js", "Tailwind CSS"],
  },
  {
    heading: "TOOLS",
    items: ["Git & GitHub", "Figma", "Antigravity"],
  },
] as const;

export const CREDENTIALS = [
  {
    issuer: "ICPC",
    title: "Honorable Mention",
    detail: "August qualifier",
  },
  {
    issuer: "ICPC",
    title: "Participant",
    detail: "May online qualifier",
  },
  {
    issuer: "CISCO",
    title: "JavaScript Essentials 1",
    detail: "Networking Academy",
  },
  {
    issuer: "CISCO",
    title: "Python Essentials 1",
    detail: "Networking Academy",
  },
] as const;
