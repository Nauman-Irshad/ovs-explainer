export type NavItem = {
  path: string;
  label: string;
  short: string;
  section: string;
};

export const NAV: NavItem[] = [
  { path: "/", label: "Overview", short: "Intro", section: "§1–2" },
  { path: "/architecture", label: "Architecture", short: "Arch", section: "§3" },
  { path: "/classification", label: "Classification", short: "Class", section: "§3.2" },
  { path: "/caching", label: "Flow Caching", short: "Cache", section: "§4" },
  { path: "/classifier-opts", label: "Classifier Opts", short: "Opts", section: "§5" },
  { path: "/invalidation", label: "Invalidation", short: "Inv", section: "§6" },
  { path: "/evaluation", label: "Evaluation", short: "Eval", section: "§7" },
  { path: "/future", label: "Future & Close", short: "End", section: "§8–9" },
];

export function navIndex(path: string): number {
  return NAV.findIndex((n) => n.path === path);
}

export function prevNext(path: string): { prev?: NavItem; next?: NavItem } {
  const i = navIndex(path);
  if (i < 0) return {};
  return {
    prev: i > 0 ? NAV[i - 1] : undefined,
    next: i < NAV.length - 1 ? NAV[i + 1] : undefined,
  };
}
