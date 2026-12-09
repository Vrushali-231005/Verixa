export const SUB_DOMAINS = [
  { id: "01", title: "Historical Figures & Leadership" },
  { id: "02", title: "Heritage, Archaeology & Material Culture" },
  { id: "03", title: "Historical Events & Social Movements" },
  { id: "04", title: "Scientific Discoveries, Innovation & Invention" },
  { id: "05", title: "Civilizations, Kingdoms & Empires" },
  { id: "06", title: "Historical Geography, Cartography & Exploration" },
  { id: "07", title: "Warfare, Battles & Military History" },
  { id: "08", title: "Cultural History, Society & Intellectual Traditions" },
  { id: "09", title: "Economic History, Trade & Industry" },
  { id: "10", title: "Environmental & Climate History" },
  { id: "11", title: "Custom Historical Inquiry" },
] as const;

export const ROLES = [
  {
    id: "researcher",
    badge: "R",
    title: "Researcher",
    description: "Organize and assess a focused inquiry",
  },
  {
    id: "learner",
    badge: "L",
    title: "Learner",
    description: "Build evidence skills with guidance",
  },
  {
    id: "writer",
    badge: "W",
    title: "Writer",
    description: "Develop well-supported historical writing",
  },
  {
    id: "historian",
    badge: "H",
    title: "Historian",
    description: "Examine records and interpretations",
  },
] as const;

export type ChecklistItem = {
  id: string;
  label: string;
  acceptedNote: string;
  pendingNote: string;
  accepted: boolean;
};

export const INITIAL_CHECKLIST: ChecklistItem[] = [
  {
    id: "topic",
    label: "Topic and domain are correct",
    acceptedNote: "Accepted into project",
    pendingNote: "Needs your review",
    accepted: false,
  },
  {
    id: "claims",
    label: "Claims reviewed",
    acceptedNote: "Accepted into project",
    pendingNote: "Needs your review",
    accepted: false,
  },
  {
    id: "sources",
    label: "Source context reviewed",
    acceptedNote: "Accepted into project",
    pendingNote: "Needs your review",
    accepted: false,
  },
  {
    id: "conflicts",
    label: "Conflicts acknowledged",
    acceptedNote: "Accepted into project",
    pendingNote: "Needs your review",
    accepted: false,
  },
  {
    id: "highlights",
    label: "Evidence highlights approved",
    acceptedNote: "Accepted into project",
    pendingNote: "Needs your review",
    accepted: false,
  },
];

export type OutlineSection = {
  id: string;
  number: string;
  title: string;
  html: string;
};

export type LinkedClaim = {
  id: string;
  code: string;
  title: string;
  quote: string;
  status: "accepted" | "conflict" | "review";
  sectionId: string;
};

export type DraftVersion = {
  id: string;
  label: string;
  savedAt: string;
  sections: OutlineSection[];
};

export const OUTLINE_TEMPLATES = [
  { id: "intro", number: "01", title: "Introduction" },
  { id: "records", number: "02", title: "The earliest records" },
  { id: "attributions", number: "03", title: "Competing attributions" },
  { id: "material", number: "04", title: "Material evidence" },
  { id: "conclusion", number: "05", title: "Conclusion" },
] as const;

export type ResearchTab = "brief" | "claims" | "highlights" | "sources";
export type NavSection = "Research" | "Write" | "Visualize" | "Sources";
export type LinkedTab = "claims" | "sources";
export type VisualTab = "timeline" | "relationships";
export type EventStatus = "reviewed" | "approximate" | "disputed" | "unknown";
export type ExportOptionId = "report" | "summary" | "timeline" | "relationship";

export const EXPORT_OPTIONS = [
  {
    id: "report",
    icon: "document",
    title: "Research report",
    description: "Editable writing, footnotes and selected evidence notes",
    formatsLabel: "DOCX or PDF",
    formats: ["PDF document", "DOCX document"],
  },
  {
    id: "summary",
    icon: "file",
    title: "Evidence summary",
    description: "Claims, review decisions and linked passages",
    formatsLabel: "PDF or DOCX",
    formats: ["PDF document", "DOCX document"],
  },
  {
    id: "timeline",
    icon: "timeline",
    title: "Timeline visual",
    description: "Final timeline with date and evidence-state legend",
    formatsLabel: "PDF or DOCX",
    formats: ["PDF document", "DOCX document"],
  },
  {
    id: "relationship",
    icon: "graph",
    title: "Relationship map",
    description: "Final network view with source relationships",
    formatsLabel: "PDF or DOCX",
    formats: ["PDF document", "DOCX document"],
  },
] as const;

export type ExportOption = (typeof EXPORT_OPTIONS)[number];

export type TimelineEventItem = {
  id: string;
  dateLabel: string;
  title: string;
  summary: string;
  status: EventStatus;
  claimsCount: number;
  sourcesCount: number;
};

export function buildInitialSections(projectTitle: string): OutlineSection[] {
  return OUTLINE_TEMPLATES.map((sec) => ({
    id: sec.id,
    number: sec.number,
    title: sec.title,
    html: `<h2>${sec.title}</h2><p>Begin drafting ${sec.title.toLowerCase()} for ${projectTitle}...</p>`,
  }));
}

export function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function countWordsFromHtml(html: string): number {
  const plain = html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  return plain ? plain.split(" ").length : 0;
}

export function formatEventTag(status: EventStatus) {
  if (status === "disputed") return { label: "Conflicting evidence", cls: "tag-rust" };
  if (status === "reviewed") return { label: "Reviewed", cls: "tag-green" };
  if (status === "approximate") return { label: "Approximate", cls: "" };
  return { label: "Inconclusive", cls: "tag-green" };
}
