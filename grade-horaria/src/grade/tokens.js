export const C = {
  bg: "#EEF1F6",
  panel: "#FFFFFF",
  panelAlt: "#F6F8FB",
  ink: "#1C2B3A",
  inkSoft: "#5A6B7C",
  inkFaint: "#8FA0B3",
  line: "#D6DEE8",
  lineSoft: "#E6EBF2",
  primary: "#2F6F5E",
  primaryDark: "#204C40",
  primaryBg: "#E7F2EE",
  amber: "#B5651D",
  amberBg: "#FBEEE2",
  dangerBg: "#F7E7E2",
  danger: "#9C4F2F",
};

export const SERIF = '"Iowan Old Style", "Palatino Linotype", Georgia, serif';
export const SANS = 'ui-sans-serif, -apple-system, "Segoe UI", Roboto, sans-serif';
export const MONO = 'ui-monospace, "SF Mono", "IBM Plex Mono", Menlo, monospace';

export const PALETA = ["#2F6F5E", "#B5651D", "#5B5EA6", "#3E7CB1", "#4F7942", "#9C4F4F", "#8A6E4B", "#6B4C7A"];

export const draftId = () => `draft-${Math.random().toString(36).slice(2, 9)}`;
export const isDraft = (id) => typeof id === "string" && id.startsWith("draft-");
