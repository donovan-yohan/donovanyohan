import { unstable_cache } from "next/cache";

export interface CuratedGithubProject {
  repo: string;
  title: string;
  blurb: string;
  tags: string[];
  accent: string;
  language?: string | null;
  githubUrl?: string | null;
  viewUrl?: string;
  image?: string;
  imageLight?: string;
  imageDark?: string;
  imageBg?: string;
  /**
   * ISO date that wins over the GitHub API's latest-commit date for both the
   * card's "UPDATED" label and sort order. For archival uploads where the
   * upload date misrepresents when the work actually happened.
   */
  dateOverride?: string;
}

export interface WorkProject extends CuratedGithubProject {
  githubUrl?: string | null;
  language?: string | null;
  latestCommitAt?: string | null;
  sortDate?: string | null;
}

const GITHUB_OWNER = "donovan-yohan";
export const WORK_PROJECTS_REVALIDATE_SECONDS = 24 * 60 * 60;
const WORK_PROJECTS_CACHE_MS = WORK_PROJECTS_REVALIDATE_SECONDS * 1000;

let workProjectsCache: { expiresAt: number; projects: WorkProject[] } | null = null;
let workProjectsPromise: Promise<WorkProject[]> | null = null;

/**
 * Source-owned shortlist for the WORK section. Edit this list when Donovan
 * decides which repos are portfolio-worthy; the build enriches/sorts it by the
 * latest public commit authored by the GitHub account when the API is reachable.
 */
export const CURATED_GITHUB_PROJECTS: CuratedGithubProject[] = [
  {
    repo: "sudoku",
    title: "Sudoku",
    blurb:
      "A daily Sudoku with four difficulty levels and interactive lessons that walk you through the next move.",
    tags: ["puzzles", "lessons", "typescript"],
    accent: "#d6d6d6",
    language: "TypeScript",
    viewUrl: "https://sudoku.donovanyohan.com",
    image: "/img/work/sudoku-preview.webp",
    imageBg: "#ffffff",
  },
  {
    repo: "Aether",
    title: "Aether",
    blurb:
      "My fork of a tiling desktop for Windows. The launcher can bring a window to your workspace or take you to it.",
    tags: ["windows", "tiling", "fork"],
    accent: "#c7b7ff",
    language: "QML",
    image: "/img/work/aether-preview.webp",
    imageBg: "#15132b",
  },
  {
    repo: "corner-lamp",
    title: "Corner Lamp",
    blurb:
      "A digital lava lamp for tall displays. Its colors follow the sun and can sync with your PC lights through Desktop Ambilight.",
    tags: ["rust", "wgpu", "simulation"],
    accent: "#ffa3ce",
    language: "Rust",
    image: "/img/work/corner-lamp-preview.webp",
    imageBg: "#281638",
  },
  {
    repo: "desktop-ambilight",
    title: "Desktop Ambilight",
    blurb:
      "Map individual lights to parts of a screen, a window, or Corner Lamp. OpenRGB sends those colors to your PC hardware.",
    tags: ["windows", "openrgb", "lighting"],
    accent: "#ffaf68",
    language: "C#",
    image: "/img/work/desktop-ambilight-preview.webp",
    imageBg: "#171624",
  },
  {
    repo: "todos",
    title: "todos",
    blurb:
      "A local task board and CLI that share one SQLite database. Capture a task in the terminal, then drag it across the board.",
    tags: ["productivity", "bun", "sqlite"],
    accent: "#e8ff3a",
    language: "TypeScript",
    image: "/img/work/todos-preview.webp",
    imageBg: "#000000",
  },
  {
    repo: "open-music-player",
    title: "SoundQ",
    blurb:
      "A self-hosted music player with a two-deck DJ mixer. Load tracks from your queue and line them up by waveform.",
    tags: ["music", "dj", "self-hosted"],
    accent: "#ff9f62",
    language: "Dart",
    image: "/img/work/soundq-preview.webp",
    imageBg: "#000000",
  },
  {
    repo: "snakebyte-studios-portfolio",
    title: "Snakebyte Studios",
    blurb:
      "The Snakebyte Studios marketing site preserved as a self-contained static archive — committed content snapshot in, CMS and trackers out.",
    tags: ["archive", "marketing site", "typescript"],
    accent: "#ff5714",
    language: "TypeScript",
    image: "/img/work/snakebyte-studios-preview.webp",
    imageBg: "#f2f2f3",
    dateOverride: "2021-10-06",
  },
  {
    repo: "quartiles",
    title: "lexitiles",
    blurb:
      "A mobile-first word-building puzzle with a tiny surface area and a very annoying amount of product taste packed into it.",
    tags: ["word game", "mobile", "typescript"],
    accent: "#5865f2",
    language: "TypeScript",
    viewUrl: "https://lexitiles.donovanyohan.com",
    image: "/img/work/lexitiles-preview.webp",
    imageLight: "/img/work/lexitiles-preview-light.webp",
    imageDark: "/img/work/lexitiles-preview-dark.webp",
    imageBg: "#11151d",
  },
  {
    repo: "typeline-svelte",
    title: "typeline",
    blurb:
      "A full typing game for tuning feel, rhythm, and input feedback without dragging a bloated product surface behind it.",
    tags: ["typing", "svelte", "typescript"],
    accent: "#00e5ef",
    language: "TypeScript",
    githubUrl: null,
    viewUrl: "https://typeline.app",
    image: "/img/work/typeline-preview.webp",
    imageBg: "#1967ff",
  },
  {
    repo: "dicesuki",
    title: "dicesuki",
    blurb:
      "A tactile 3D dice roller with physics simulation, device-motion controls, and enough polish to make random numbers feel dramatic.",
    tags: ["dice", "3d", "typescript"],
    accent: "#f97316",
    language: "TypeScript",
    viewUrl: "https://dice.donovanyohan.com",
    image: "/img/work/dicesuki-preview.webp",
    imageLight: "/img/work/dicesuki-preview-light.webp",
    imageDark: "/img/work/dicesuki-preview-dark.webp",
    imageBg: "#111827",
  },
  {
    repo: "sample-sound",
    title: "sample-sound",
    blurb:
      "A tiny browser soundboard for fast meme/audio triggers, keyboard shortcuts, and exactly the amount of chaos the room deserves.",
    tags: ["soundboard", "audio", "javascript"],
    accent: "#ff2d70",
    language: "JavaScript",
    githubUrl: null,
    viewUrl: "https://soundboard.donovanyohan.com",
    image: "/img/work/sample-sound-preview.webp",
    imageLight: "/img/work/sample-sound-preview-light.webp",
    imageDark: "/img/work/sample-sound-preview-dark.webp",
    imageBg: "#08060d",
  },
  {
    repo: "donovanyohan",
    title: "donovanyohan.com",
    blurb:
      "This site: a public portfolio wired into a private writing vault, with the privacy boundary treated like load-bearing infrastructure.",
    tags: ["portfolio", "next.js", "vault"],
    accent: "#ffe600",
    language: "TypeScript",
    viewUrl: "https://donovanyohan.com",
    image: "/img/work/donovanyohan-preview.webp",
    imageLight: "/img/work/donovanyohan-preview-light.webp",
    imageDark: "/img/work/donovanyohan-preview-dark.webp",
    imageBg: "#ffffff",
  },
];

interface GithubRepoResponse {
  html_url?: string;
  pushed_at?: string;
  language?: string | null;
}

interface GithubCommitResponse {
  commit?: {
    author?: {
      date?: string;
    };
  };
}

const githubHeaders = (): HeadersInit => {
  const headers: HeadersInit = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  const token = process.env.GITHUB_TOKEN ?? process.env.GH_TOKEN;
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
};

const fetchJson = async <T>(url: string): Promise<T | null> => {
  try {
    const response = await fetch(url, { headers: githubHeaders() });
    if (!response.ok) return null;
    return (await response.json()) as T;
  } catch {
    return null;
  }
};

const latestAuthoredCommit = async (repo: string): Promise<string | undefined> => {
  const commits = await fetchJson<GithubCommitResponse[]>(
    `https://api.github.com/repos/${GITHUB_OWNER}/${repo}/commits?author=${GITHUB_OWNER}&per_page=1`
  );
  return commits?.[0]?.commit?.author?.date;
};

const loadWorkProjects = async (): Promise<WorkProject[]> => {
  const projects = await Promise.all(
    CURATED_GITHUB_PROJECTS.map(async (project, index) => {
      const [repoMeta, fetchedCommitAt] = await Promise.all([
        fetchJson<GithubRepoResponse>(
          `https://api.github.com/repos/${GITHUB_OWNER}/${project.repo}`
        ),
        project.dateOverride ? Promise.resolve(undefined) : latestAuthoredCommit(project.repo),
      ]);
      const latestCommitAt = project.dateOverride ?? fetchedCommitAt;
      const sortDate = latestCommitAt ?? repoMeta?.pushed_at;
      return {
        ...project,
        githubUrl:
          project.githubUrl === null
            ? null
            : (project.githubUrl ??
              repoMeta?.html_url ??
              `https://github.com/${GITHUB_OWNER}/${project.repo}`),
        language: repoMeta?.language ?? project.language ?? null,
        latestCommitAt: latestCommitAt ?? null,
        sortDate: sortDate ?? `1970-01-01T00:00:00.${String(999 - index).padStart(3, "0")}Z`,
      } satisfies WorkProject;
    })
  );

  return projects.sort((a, b) => {
    const viewDelta = Number(Boolean(b.viewUrl)) - Number(Boolean(a.viewUrl));
    if (viewDelta !== 0) return viewDelta;
    return (b.sortDate ?? "").localeCompare(a.sortDate ?? "");
  });
};

const loadCachedWorkProjects = unstable_cache(
  loadWorkProjects,
  ["work-projects", GITHUB_OWNER, JSON.stringify(CURATED_GITHUB_PROJECTS)],
  { revalidate: WORK_PROJECTS_REVALIDATE_SECONDS }
);

export const getWorkProjects = async (): Promise<WorkProject[]> => {
  const now = Date.now();
  if (workProjectsCache && workProjectsCache.expiresAt > now) return workProjectsCache.projects;
  if (workProjectsPromise) return workProjectsPromise;

  workProjectsPromise = loadCachedWorkProjects().then((projects) => {
    workProjectsCache = {
      expiresAt: Date.now() + WORK_PROJECTS_CACHE_MS,
      projects,
    };
    return projects;
  });

  try {
    return await workProjectsPromise;
  } finally {
    workProjectsPromise = null;
  }
};
