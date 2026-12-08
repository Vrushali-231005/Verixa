"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ChangeEvent, type RefObject } from "react";
import { Brand } from "@/components/ui/brand";
import { Icon } from "@/components/ui/icon";

const SUB_DOMAINS = [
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

const ROLES = [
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

type ChecklistItem = {
  id: string;
  label: string;
  acceptedNote: string;
  pendingNote: string;
  accepted: boolean;
};

const INITIAL_CHECKLIST: ChecklistItem[] = [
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

type OutlineSection = {
  id: string;
  number: string;
  title: string;
  html: string;
};

type LinkedClaim = {
  id: string;
  code: string;
  title: string;
  quote: string;
  status: "accepted" | "conflict" | "review";
  sectionId: string;
};

type DraftVersion = {
  id: string;
  label: string;
  savedAt: string;
  sections: OutlineSection[];
};

const OUTLINE_TEMPLATES = [
  { id: "intro", number: "01", title: "Introduction" },
  { id: "records", number: "02", title: "The earliest records" },
  { id: "attributions", number: "03", title: "Competing attributions" },
  { id: "material", number: "04", title: "Material evidence" },
  { id: "conclusion", number: "05", title: "Conclusion" },
] as const;

function buildInitialSections(projectTitle: string): OutlineSection[] {
  return OUTLINE_TEMPLATES.map((sec) => ({
    id: sec.id,
    number: sec.number,
    title: sec.title,
    html: `<h2>${sec.title}</h2><p>Begin drafting ${sec.title.toLowerCase()} for ${projectTitle}...</p>`,
  }));
}

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function countWordsFromHtml(html: string): number {
  const plain = html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  return plain ? plain.split(" ").length : 0;
}

function EditablePaper({
  initialHtml,
  editorRef,
  onHtmlChange,
}: {
  initialHtml: string;
  editorRef: RefObject<HTMLDivElement | null>;
  onHtmlChange: (html: string) => void;
}) {
  const [mountHtml] = useState(() => initialHtml);

  return (
    <div
      ref={editorRef}
      contentEditable
      suppressContentEditableWarning
      role="textbox"
      aria-multiline="true"
      aria-label="Working draft editor"
      style={{ outline: "none", minHeight: 520 }}
      onInput={(e) => onHtmlChange(e.currentTarget.innerHTML)}
      dangerouslySetInnerHTML={{ __html: mountHtml }}
    />
  );
}

type ResearchTab = "brief" | "claims" | "highlights" | "sources";
type NavSection = "Research" | "Write" | "Visualize" | "Sources";
type LinkedTab = "claims" | "sources";
type VisualTab = "timeline" | "relationships";
type EventStatus = "reviewed" | "approximate" | "disputed" | "unknown";
type ExportOptionId = "report" | "summary" | "timeline" | "relationship";

const EXPORT_OPTIONS = [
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

type TimelineEventItem = {
  id: string;
  dateLabel: string;
  title: string;
  summary: string;
  status: EventStatus;
  claimsCount: number;
  sourcesCount: number;
};

export default function NewProjectPage() {
  const [wizardKey, setWizardKey] = useState(0);

  useEffect(() => {
    return () => {
      setWizardKey((k) => k + 1);
    };
  }, []);

  return <NewProjectWizard key={wizardKey} />;
}

function NewProjectWizard() {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [topic, setTopic] = useState("");
  const [selectedId, setSelectedId] = useState<string>("02");
  const [selectedRoleId, setSelectedRoleId] = useState<string>("researcher");
  const [navSection, setNavSection] = useState<NavSection>("Research");
  const [showWorkspaceChoice, setShowWorkspaceChoice] = useState(false);
  const [showExportView, setShowExportView] = useState(false);
  const [researchTab, setResearchTab] = useState<ResearchTab>("brief");
  const [checklist, setChecklist] = useState<ChecklistItem[]>(() =>
    INITIAL_CHECKLIST.map((item) => ({ ...item }))
  );

  // Stage 2: Writing workspace state
  const [preserveVoice, setPreserveVoice] = useState(true);
  const [uploadedStyleFile, setUploadedStyleFile] = useState<string | null>(null);
  const [outputLanguage, setOutputLanguage] = useState("English (UK)");
  const [sections, setSections] = useState<OutlineSection[]>(() =>
    buildInitialSections("Untitled research project")
  );
  const [activeSectionId, setActiveSectionId] = useState<string>("intro");
  const [editorRevision, setEditorRevision] = useState(0);
  const [draftSaved, setDraftSaved] = useState(true);
  const [linkedTab, setLinkedTab] = useState<LinkedTab>("claims");
  const [linkedClaims, setLinkedClaims] = useState<LinkedClaim[]>([]);
  const [showClaimForm, setShowClaimForm] = useState(false);
  const [claimQuote, setClaimQuote] = useState("");
  const [claimTitle, setClaimTitle] = useState("");
  const [claimStatus, setClaimStatus] = useState<LinkedClaim["status"]>("accepted");
  const [evidenceChecked, setEvidenceChecked] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [versions, setVersions] = useState<DraftVersion[]>([]);
  const [aiDetectorScore, setAiDetectorScore] = useState<number | null>(null);
  const [aiModelNotice, setAiModelNotice] = useState(false);

  // Stage 2: Visualization workspace state (real project data, empty until populated/added)
  const [visualTab, setVisualTab] = useState<VisualTab>("timeline");
  const [showEvidenceStatus, setShowEvidenceStatus] = useState(true);
  const [keepDisputedApproximate, setKeepDisputedApproximate] = useState(true);
  const [timelineEvents] = useState<TimelineEventItem[]>([]);
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);

  // Stage 3: Export state
  const [selectedExportId, setSelectedExportId] = useState<ExportOptionId>("report");
  const [exportFormat, setExportFormat] = useState<string>("PDF document");
  const [includeAppendix, setIncludeAppendix] = useState(true);
  const [exportDone, setExportDone] = useState(false);

  const editorRef = useRef<HTMLDivElement | null>(null);
  const savedRangeRef = useRef<Range | null>(null);

  const selectedDomain = SUB_DOMAINS.find((d) => d.id === selectedId);
  const selectedRole = ROLES.find((r) => r.id === selectedRoleId);
  const projectTitle = topic.trim() || "Untitled research project";
  const reviewedCount = checklist.filter((item) => item.accepted).length;
  const activeSection = sections.find((s) => s.id === activeSectionId) ?? sections[0];
  const wordCount = countWordsFromHtml(activeSection.html);
  const selectedEvent =
    timelineEvents.find((ev) => ev.id === selectedEventId) ?? timelineEvents[0] ?? null;
  const selectedExportOption =
    EXPORT_OPTIONS.find((opt) => opt.id === selectedExportId) ?? EXPORT_OPTIONS[0];
  const latestVersionLabel = versions.length > 0 ? versions[0].label : "Final · v1";

  function openExportView(defaultId: ExportOptionId) {
    const option = EXPORT_OPTIONS.find((opt) => opt.id === defaultId) ?? EXPORT_OPTIONS[0];
    setSelectedExportId(option.id);
    setExportFormat(option.formats[0]);
    setExportDone(false);
    setShowWorkspaceChoice(false);
    setShowExportView(true);
  }

  function handleSelectExportOption(id: ExportOptionId) {
    const option = EXPORT_OPTIONS.find((opt) => opt.id === id) ?? EXPORT_OPTIONS[0];
    setSelectedExportId(option.id);
    setExportFormat(option.formats[0]);
    setExportDone(false);
  }

  function handleExportDownload() {
    const plainSections = sections
      .map((s) => {
        const text = s.html
          .replace(/<[^>]+>/g, " ")
          .replace(/\s+/g, " ")
          .trim();
        return `${s.number}. ${s.title}\n${text}`;
      })
      .join("\n\n");

    const appendixText = includeAppendix
      ? `\n\n--- Source & Evidence Appendix ---\nLinked claims: ${linkedClaims.length}\n${
          linkedClaims.map((c) => `- ${c.code}: ${c.title}`).join("\n") || "None linked yet."
        }`
      : "";

    const content =
      `VERIXA Export — ${selectedExportOption.title}\n` +
      `Project: ${projectTitle}\n` +
      `Domain: ${selectedDomain?.title ?? "—"}\n` +
      `Version: ${latestVersionLabel}\n` +
      `Format: ${exportFormat}\n` +
      `Language: ${outputLanguage}\n\n` +
      plainSections +
      appendixText;

    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${projectTitle.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${selectedExportOption.id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    setExportDone(true);
  }

  function formatEventTag(status: EventStatus) {
    if (status === "disputed") return { label: "Conflicting evidence", cls: "tag-rust" };
    if (status === "reviewed") return { label: "Reviewed", cls: "tag-green" };
    if (status === "approximate") return { label: "Approximate", cls: "" };
    return { label: "Inconclusive", cls: "tag-green" };
  }

  function enterWorkspace() {
    setSections(buildInitialSections(projectTitle));
    setActiveSectionId("intro");
    setEditorRevision((r) => r + 1);
    setShowWorkspaceChoice(false);
    setShowExportView(false);
    setAiDetectorScore(null);
    setAiModelNotice(false);
    setNavSection("Research");
    setStep(3);
  }

  function toggleChecklistItem(id: string) {
    setChecklist((prev) =>
      prev.map((item) => (item.id === id ? { ...item, accepted: !item.accepted } : item))
    );
  }

  function updateSectionHtml(sectionId: string, html: string) {
    setDraftSaved(false);
    setEvidenceChecked(false);
    setSections((prev) => prev.map((s) => (s.id === sectionId ? { ...s, html } : s)));
    setDraftSaved(true);
  }

  function applyFormat(command: string, value?: string) {
    const editor = editorRef.current;
    if (!editor) return;
    editor.focus();
    document.execCommand(command, false, value);
    updateSectionHtml(activeSection.id, editor.innerHTML);
  }

  function applyHeadingToggle() {
    const editor = editorRef.current;
    if (!editor) return;
    editor.focus();
    const block = document.queryCommandValue("formatBlock").toLowerCase();
    document.execCommand("formatBlock", false, block === "h3" ? "p" : "h3");
    updateSectionHtml(activeSection.id, editor.innerHTML);
  }

  function applyBlockquoteToggle() {
    const editor = editorRef.current;
    if (!editor) return;
    editor.focus();
    const block = document.queryCommandValue("formatBlock").toLowerCase();
    document.execCommand("formatBlock", false, block === "blockquote" ? "p" : "blockquote");
    updateSectionHtml(activeSection.id, editor.innerHTML);
  }

  function captureSelection() {
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return;
    const range = selection.getRangeAt(0);
    if (editorRef.current?.contains(range.commonAncestorContainer)) {
      savedRangeRef.current = range.cloneRange();
      const text = selection.toString().trim();
      if (text) setClaimQuote(text);
    }
  }

  function openLinkClaimForm() {
    captureSelection();
    setShowClaimForm(true);
    setLinkedTab("claims");
  }

  function handleSaveLinkedClaim() {
    const title = claimTitle.trim() || claimQuote.trim();
    if (!title) return;
    const nextNumber = linkedClaims.length + 1;
    const code = `C-${String(nextNumber).padStart(3, "0")}`;

    if (savedRangeRef.current && editorRef.current) {
      const selection = window.getSelection();
      if (selection) {
        selection.removeAllRanges();
        selection.addRange(savedRangeRef.current);
        savedRangeRef.current.collapse(false);
        const sup = document.createElement("sup");
        sup.textContent = String(nextNumber);
        savedRangeRef.current.insertNode(sup);
        updateSectionHtml(activeSection.id, editorRef.current.innerHTML);
      }
    }

    setLinkedClaims((prev) => [
      {
        id: `${Date.now()}`,
        code,
        title,
        quote: claimQuote.trim(),
        status: claimStatus,
        sectionId: activeSection.id,
      },
      ...prev,
    ]);
    setClaimTitle("");
    setClaimQuote("");
    setShowClaimForm(false);
    savedRangeRef.current = null;
  }

  function handleDraftFromResearch() {
    const acceptedItems = checklist.filter((c) => c.accepted);
    const acceptedSummary =
      acceptedItems.length > 0
        ? `Approved items carried forward: ${acceptedItems.map((i) => i.label.toLowerCase()).join(", ")}.`
        : `Domain focus: ${selectedDomain?.title ?? "General historical inquiry"}.`;

    const draftBlock =
      `<h3>Working notes</h3>` +
      `<p>Drafting ${escapeHtml(activeSection.title.toLowerCase())} for <strong>${escapeHtml(projectTitle)}</strong> (${escapeHtml(outputLanguage)}). ${escapeHtml(acceptedSummary)}</p>`;

    const nextHtml = `${activeSection.html}${draftBlock}`;
    updateSectionHtml(activeSection.id, nextHtml);
    setEditorRevision((r) => r + 1);
  }

  function handleRunAiCheck() {
    setAiModelNotice(true);
  }

  function handleStyleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) setUploadedStyleFile(file.name);
  }

  function saveVersionSnapshot() {
    const now = new Date();
    const timeLabel = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    setVersions((prev) => [
      {
        id: `${Date.now()}`,
        label: `Draft v${prev.length + 1}`,
        savedAt: timeLabel,
        sections: sections.map((s) => ({ ...s })),
      },
      ...prev,
    ]);
  }

  function restoreVersion(version: DraftVersion) {
    setSections(version.sections.map((s) => ({ ...s })));
    setEditorRevision((r) => r + 1);
    setDraftSaved(true);
  }

  function addOutlineSection() {
    const num = String(sections.length + 1).padStart(2, "0");
    const newId = `section-${Date.now()}`;
    const newTitle = `Section ${num}`;
    setSections((prev) => [
      ...prev,
      {
        id: newId,
        number: num,
        title: newTitle,
        html: `<h2>${newTitle}</h2><p>Write here...</p>`,
      },
    ]);
    setActiveSectionId(newId);
    setEditorRevision((r) => r + 1);
  }

  if (step === 3) {
    return (
      <div className="app-shell">
        <header className="app-header">
          <div className="app-brand">
            <Brand />
            <span className="app-divider" aria-hidden="true" />
            <button
              type="button"
              className="project-switcher"
              onClick={() => setStep(1)}
              title="Edit project topic"
            >
              {projectTitle}
              <Icon name="chevron" size={14} />
            </button>
          </div>

          <div className="app-tools">
            <span className="saved">
              <Icon name="check" size={14} />
              Project saved
            </span>
            <button
              type="button"
              className="avatar"
              style={{ justifyContent: "center" }}
              aria-label={selectedRole ? `${selectedRole.title} profile` : "User profile"}
            >
              {selectedRole?.badge ?? "R"}
            </button>
          </div>
        </header>

        <nav className="project-nav" aria-label="Project sections">
          {(["Research", "Write", "Visualize", "Sources"] as const).map((item) => (
            <button
              type="button"
              key={item}
              className={!showWorkspaceChoice && !showExportView && navSection === item ? "active" : undefined}
              onClick={() => {
                setShowWorkspaceChoice(false);
                setShowExportView(false);
                setNavSection(item);
              }}
            >
              {item}
            </button>
          ))}
        </nav>

        <main className="app-main">
          {showExportView ? (
            <section className="export-wrap">
              <button
                type="button"
                className="back-link"
                onClick={() => {
                  setShowExportView(false);
                  setShowWorkspaceChoice(true);
                }}
              >
                &larr; Back to workspace choice
              </button>

              <div className="page-header">
                <div>
                  <p className="eyebrow">Stage 3 · Final product</p>
                  <h1>Export your finished work</h1>
                  <p>
                    Choose the final format for your writing or visualization. Evidence notices and
                    source links remain attached.
                  </p>
                </div>
              </div>

              <div className="export-layout">
                <div className="export-options">
                  {EXPORT_OPTIONS.map((option) => {
                    const isSelected = option.id === selectedExportId;
                    return (
                      <button
                        type="button"
                        key={option.id}
                        className={isSelected ? "selected" : undefined}
                        aria-pressed={isSelected}
                        onClick={() => handleSelectExportOption(option.id)}
                      >
                        <span className="export-icon">
                          <Icon name={option.icon} size={20} />
                        </span>
                        <div>
                          <h3>{option.title}</h3>
                          <p>{option.description}</p>
                          <small>{option.formatsLabel}</small>
                        </div>
                        {isSelected && (
                          <span className="radio-check" aria-hidden="true">
                            <Icon name="check" size={12} />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                <aside className="export-summary">
                  <p className="eyebrow">Final product</p>
                  <h2>{selectedExportOption.title}</h2>

                  <div>
                    <span>Project</span>
                    <strong>{projectTitle}</strong>
                  </div>
                  <div>
                    <span>Version</span>
                    <strong>{latestVersionLabel}</strong>
                  </div>
                  <div>
                    <span>Evidence notices</span>
                    <strong>Included</strong>
                  </div>
                  <div>
                    <span>Output language</span>
                    <strong>{outputLanguage}</strong>
                  </div>

                  <label>
                    File format
                    <select
                      value={exportFormat}
                      onChange={(e) => {
                        setExportFormat(e.target.value);
                        setExportDone(false);
                      }}
                    >
                      {selectedExportOption.formats.map((fmt) => (
                        <option key={fmt} value={fmt}>
                          {fmt}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="check-row">
                    <input
                      type="checkbox"
                      checked={includeAppendix}
                      onChange={(e) => {
                        setIncludeAppendix(e.target.checked);
                        setExportDone(false);
                      }}
                    />
                    Include source and evidence appendix
                  </label>

                  <button
                    type="button"
                    className="button button-primary"
                    onClick={handleExportDownload}
                  >
                    Export final product
                    <Icon name="download" size={15} />
                  </button>

                  {exportDone && (
                    <div className="export-done">
                      <Icon name="check" size={15} />
                      <p>
                        <strong>Export complete</strong>
                        <span>
                          {selectedExportOption.title} ({exportFormat}) generated.
                        </span>
                      </p>
                    </div>
                  )}
                </aside>
              </div>

              <div className="return-dashboard">
                <Icon name="check" size={14} />
                <span>Final version saved</span>
                <button type="button" onClick={() => router.push("/dashboard")}>
                  Return to dashboard
                  <Icon name="arrow" size={14} />
                </button>
              </div>
            </section>
          ) : showWorkspaceChoice ? (
            <section className="choose-wrap">
              <p className="eyebrow">Stage 2 · Create</p>
              <h1>Choose your workspace</h1>
              <p>
                Your accepted research, sources and unresolved warnings will stay connected in
                either format.
              </p>

              <div className="workspace-options">
                <button
                  type="button"
                  onClick={() => {
                    setShowWorkspaceChoice(false);
                    setNavSection("Write");
                  }}
                >
                  <span>
                    <Icon name="edit" size={22} />
                  </span>
                  <small>Long-form output</small>
                  <h2>Writing workspace</h2>
                  <p>
                    Create an editable research paper, article or narrative with evidence-linked
                    claims and voice controls.
                  </p>
                  <ul>
                    <li>Editable document</li>
                    <li>Preserve your writing voice</li>
                    <li>Language and citation controls</li>
                  </ul>
                  <strong>
                    Start writing
                    <Icon name="arrow" size={14} />
                  </strong>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowWorkspaceChoice(false);
                    setNavSection("Visualize");
                  }}
                >
                  <span>
                    <Icon name="graph" size={22} />
                  </span>
                  <small>Visual output</small>
                  <h2>Visualization workspace</h2>
                  <p>
                    Turn the accepted record into an evidence-linked timeline or relationship map.
                  </p>
                  <ul>
                    <li>Timeline and relationship views</li>
                    <li>Uncertainty shown clearly</li>
                    <li>Language and label controls</li>
                  </ul>
                  <strong>
                    Start visualizing
                    <Icon name="arrow" size={14} />
                  </strong>
                </button>
              </div>

              <button
                type="button"
                className="back-link"
                onClick={() => {
                  setShowWorkspaceChoice(false);
                  setNavSection("Research");
                }}
              >
                &larr; Return to research review
              </button>
            </section>
          ) : (
            <>
          {navSection === "Research" && (
            <>
              <div className="research-header">
                <div>
                  <p className="eyebrow">Stage 1 · Research</p>
                  <h1>{projectTitle}</h1>
                  <p>
                    VERIXA will organize the context, evidence and competing claims around your
                    topic once research is run.
                  </p>
                </div>

                <div className="research-progress">
                  <span>
                    <i style={{ width: "0%" }} />
                  </span>
                  <small>Awaiting research · 0 sources analyzed</small>
                </div>
              </div>

              <div className="evidence-disclaimer">
                <Icon name="warning" size={16} />
                <p style={{ margin: 0 }}>
                  No search results loaded yet.{" "}
                  <span>
                    Context, claims and sources for this project will appear here after search data
                    is generated.
                  </span>
                </p>
              </div>

              <div className="research-tabs" role="tablist" aria-label="Research views">
                <button
                  type="button"
                  role="tab"
                  aria-selected={researchTab === "brief"}
                  className={researchTab === "brief" ? "active" : undefined}
                  onClick={() => setResearchTab("brief")}
                >
                  Research brief
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={researchTab === "claims"}
                  className={researchTab === "claims" ? "active" : undefined}
                  onClick={() => setResearchTab("claims")}
                >
                  Claims &amp; conflicts
                  <span>0</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={researchTab === "highlights"}
                  className={researchTab === "highlights" ? "active" : undefined}
                  onClick={() => setResearchTab("highlights")}
                >
                  Evidence highlights
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={researchTab === "sources"}
                  className={researchTab === "sources" ? "active" : undefined}
                  onClick={() => setResearchTab("sources")}
                >
                  Sources
                </button>
              </div>

              <div className="research-workspace">
                <div className="research-feed">
                  {researchTab === "brief" && (
                    <>
                      <article className="research-summary">
                        <span className="tag">Context overview</span>
                        <h2>{projectTitle}</h2>
                        <p>
                          No research brief has been generated for this topic yet. Once search
                          results are loaded, VERIXA will separate documented context, competing
                          claims and source attribution limits here.
                        </p>

                        <div className="key-context">
                          <div>
                            <small>Period</small>
                            <strong>Pending research</strong>
                          </div>
                          <div>
                            <small>Domain</small>
                            <strong>{selectedDomain?.title ?? "—"}</strong>
                          </div>
                          <div>
                            <small>Evidence base</small>
                            <strong>0 sources</strong>
                          </div>
                        </div>
                      </article>

                      <div className="finding-grid">
                        <article>
                          <span className="tag tag-green">Strong context</span>
                          <h3>No context findings yet</h3>
                          <p>
                            Supporting context and established historical records for your topic
                            will appear here after research runs.
                          </p>
                          <button type="button" onClick={() => setResearchTab("highlights")}>
                            See evidence <Icon name="arrow" size={13} />
                          </button>
                        </article>

                        <article>
                          <span className="tag tag-rust">Conflict found</span>
                          <h3>No conflicts identified yet</h3>
                          <p>
                            Competing accounts and attribution differences will appear here once
                            sources are analyzed.
                          </p>
                          <button type="button" onClick={() => setResearchTab("claims")}>
                            Review conflict <Icon name="arrow" size={13} />
                          </button>
                        </article>
                      </div>
                    </>
                  )}

                  {researchTab === "claims" && (
                    <div className="card empty-state">
                      <Icon name="search" size={26} />
                      <h3>No claims &amp; conflicts yet</h3>
                      <p>
                        Claims and conflicting source accounts for &ldquo;{projectTitle}&rdquo;
                        will appear here once search data is available.
                      </p>
                    </div>
                  )}

                  {researchTab === "highlights" && (
                    <div className="card empty-state">
                      <Icon name="document" size={26} />
                      <h3>No evidence highlights yet</h3>
                      <p>
                        Key passages extracted for &ldquo;{projectTitle}&rdquo; will appear here
                        once sources are analyzed.
                      </p>
                    </div>
                  )}

                  {researchTab === "sources" && (
                    <div className="card empty-state">
                      <Icon name="book" size={26} />
                      <h3>No sources analyzed yet</h3>
                      <p>
                        Primary and secondary sources gathered for &ldquo;{projectTitle}&rdquo;
                        will appear here after research runs.
                      </p>
                    </div>
                  )}
                </div>

                <aside className="approval-panel">
                  <div className="approval-heading">
                    <p className="eyebrow">Your review</p>
                    <h2>Research checklist</h2>
                    <p>Approve the material you want carried into the next workspace.</p>
                  </div>

                  <div className="approval-progress">
                    <span>
                      <i style={{ width: `${(reviewedCount / checklist.length) * 100}%` }} />
                    </span>
                    <small>
                      {reviewedCount} of {checklist.length} reviewed
                    </small>
                  </div>

                  {checklist.map((item) => (
                    <button
                      type="button"
                      key={item.id}
                      className={item.accepted ? "accepted" : undefined}
                      onClick={() => toggleChecklistItem(item.id)}
                    >
                      <span>{item.accepted && <Icon name="check" size={12} />}</span>
                      <div>
                        <strong>{item.label}</strong>
                        <small>{item.accepted ? item.acceptedNote : item.pendingNote}</small>
                      </div>
                    </button>
                  ))}

                  <div className="approval-note">
                    <Icon name="warning" size={15} />
                    <p>
                      You can continue with unresolved items. VERIXA will preserve their warnings.
                    </p>
                  </div>

                  <button
                    type="button"
                    className="button button-primary"
                    onClick={() => setShowWorkspaceChoice(true)}
                  >
                    Proceed to workspace
                    <Icon name="arrow" size={15} />
                  </button>
                </aside>
              </div>
            </>
          )}

          {navSection === "Write" && (
            <>
              <div className="writing-toolbar">
                <div>
                  <p className="eyebrow">Stage 2 · Writing workspace</p>
                  <h1>Working synthesis</h1>
                </div>

                <div>
                  <span className="saved" style={{ display: "inline-flex", alignItems: "center" }}>
                    <Icon name="check" size={14} />
                    {draftSaved ? "Draft saved" : "Saving…"}
                  </span>
                  <button
                    type="button"
                    className="button button-secondary"
                    onClick={() => setEvidenceChecked(true)}
                  >
                    Check against evidence
                  </button>
                  <button
                    type="button"
                    className="button button-primary"
                    onClick={() => openExportView("report")}
                  >
                    Continue to export
                    <Icon name="arrow" size={15} />
                  </button>
                </div>
              </div>

              <div className="creation-controls">
                <div
                  className="voice-control"
                  style={{
                    padding: "10px 12px",
                    background: preserveVoice ? "#e8efe4" : "var(--cream-light)",
                    border: preserveVoice ? "1px solid var(--forest)" : "1px solid var(--sand)",
                    borderLeft: preserveVoice ? "3px solid var(--rust)" : "3px solid var(--sand)",
                    transition: "0.2s ease",
                  }}
                >
                  <button
                    type="button"
                    role="switch"
                    aria-checked={preserveVoice}
                    aria-label="Don't change my voice"
                    className={`toggle ${preserveVoice ? "on" : ""}`}
                    onClick={() => setPreserveVoice((v) => !v)}
                    style={{ flexShrink: 0 }}
                  >
                    <i />
                  </button>
                  <div style={{ minWidth: 0 }}>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                        flexWrap: "wrap",
                      }}
                    >
                      <strong
                        style={{
                          fontSize: 12,
                          color: preserveVoice ? "var(--forest)" : "var(--forest-dark)",
                        }}
                      >
                        Don&apos;t change my voice
                      </strong>
                      <span
                        className={`tag ${preserveVoice ? "tag-rust" : ""}`}
                        style={{
                          marginTop: 0,
                          display: "inline-flex",
                          padding: "2px 6px",
                          fontSize: 8,
                          color: preserveVoice ? "#7f3d29" : "var(--muted)",
                        }}
                      >
                        {preserveVoice ? "Core feature · Active" : "Core feature · Off"}
                      </span>
                    </div>
                    <span
                      style={{
                        marginTop: 4,
                        fontSize: 9.5,
                        color: preserveVoice ? "#3d4f45" : "var(--muted)",
                      }}
                    >
                      VERIXA will preserve your tone, sentence rhythm and word choice.
                    </span>
                  </div>
                </div>

                <label className="upload-control">
                  <input
                    type="file"
                    accept=".docx,.pdf,.txt"
                    onChange={handleStyleFileChange}
                  />
                  <Icon name="download" size={16} />
                  <div>
                    <strong>{uploadedStyleFile ?? "Upload previous writing"}</strong>
                    <small>
                      {uploadedStyleFile
                        ? "Reference sample attached for style guidance"
                        : "DOCX, PDF or TXT · used only to learn your style"}
                    </small>
                  </div>
                </label>

                <label className="language-control">
                  Output language
                  <select
                    value={outputLanguage}
                    onChange={(e) => setOutputLanguage(e.target.value)}
                  >
                    <option value="English (UK)">English (UK)</option>
                  </select>
                </label>
              </div>

              <div
                aria-label="AI usage detector"
                style={{
                  marginBottom: 14,
                  padding: "11px 16px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 18,
                  flexWrap: "wrap",
                  border: "1px solid var(--sand)",
                  background: "var(--paper)",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <span className="tag">AI detector</span>
                  <div>
                    <strong style={{ display: "block", fontSize: 12, color: "var(--forest)" }}>
                      {aiDetectorScore !== null
                        ? `AI used in your writing: ${aiDetectorScore}%`
                        : "AI used in your writing"}
                    </strong>
                    <span
                      style={{
                        display: "block",
                        marginTop: 2,
                        fontSize: 10,
                        color: "var(--muted)",
                      }}
                    >
                      {aiModelNotice
                        ? "AI detector model not connected yet — connect your model to run detection."
                        : "Awaiting AI detector model · connect your model to check AI usage."}
                    </span>
                  </div>
                </div>

                <div style={{ flex: "1 1 180px", maxWidth: 260 }}>
                  <div style={{ height: 6, background: "var(--sand-light)" }}>
                    {aiDetectorScore !== null && (
                      <div
                        style={{
                          width: `${aiDetectorScore}%`,
                          height: "100%",
                          background: aiDetectorScore > 25 ? "var(--rust)" : "var(--forest)",
                          transition: "width 0.25s ease",
                        }}
                      />
                    )}
                  </div>
                  <div
                    style={{
                      marginTop: 4,
                      display: "flex",
                      justifyContent: "space-between",
                      fontSize: 9,
                      color: "var(--muted)",
                    }}
                  >
                    <span>{aiDetectorScore !== null ? `${aiDetectorScore}% AI` : "Not checked"}</span>
                    <span>{aiDetectorScore !== null ? "Model score" : "Model pending"}</span>
                  </div>
                </div>

                <button
                  type="button"
                  className="button button-secondary"
                  onClick={handleRunAiCheck}
                  style={{ minHeight: 34, padding: "0 14px", fontSize: 11 }}
                >
                  Check AI usage
                </button>
              </div>

              <div className="writing-layout">
                <aside className="outline">
                  <p className="panel-label">Document outline</p>
                  {sections.map((section) => (
                    <button
                      type="button"
                      key={section.id}
                      className={section.id === activeSection.id ? "active" : undefined}
                      onClick={() => {
                        setActiveSectionId(section.id);
                        setEditorRevision((r) => r + 1);
                      }}
                    >
                      <span>{section.number}</span>
                      {section.title}
                    </button>
                  ))}

                  <button
                    type="button"
                    onClick={addOutlineSection}
                    style={{ color: "var(--rust)", marginTop: 4 }}
                  >
                    <Icon name="plus" size={13} />
                    Add section
                  </button>

                  <hr />

                  <button
                    type="button"
                    onClick={() => setShowHistory((v) => !v)}
                    style={{ alignItems: "center" }}
                  >
                    <Icon name="clock" size={14} />
                    Version history
                  </button>

                  {showHistory && (
                    <div style={{ marginTop: 10, paddingTop: 10, borderTop: "1px solid var(--sand-light)" }}>
                      <button
                        type="button"
                        className="button button-secondary"
                        onClick={saveVersionSnapshot}
                        style={{ width: "100%", minHeight: 32, fontSize: 10, padding: "0 10px" }}
                      >
                        Save snapshot
                      </button>
                      {versions.length === 0 ? (
                        <p style={{ margin: "10px 0 0", fontSize: 9, color: "var(--muted)" }}>
                          No snapshots saved yet.
                        </p>
                      ) : (
                        versions.map((ver) => (
                          <button
                            type="button"
                            key={ver.id}
                            onClick={() => restoreVersion(ver)}
                            style={{
                              width: "100%",
                              padding: "8px 4px",
                              border: 0,
                              borderBottom: "1px solid var(--sand-light)",
                              background: "transparent",
                              textAlign: "left",
                              fontSize: 10,
                              color: "var(--forest-dark)",
                            }}
                          >
                            <strong>{ver.label}</strong> ·{" "}
                            <span style={{ color: "var(--muted)" }}>{ver.savedAt}</span>
                          </button>
                        ))
                      )}
                    </div>
                  )}
                </aside>

                <section className="editor">
                  <div className="editor-tools" role="toolbar" aria-label="Formatting tools">
                    <button
                      type="button"
                      title="Bold"
                      aria-label="Bold"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => applyFormat("bold")}
                      style={{ fontWeight: 700 }}
                    >
                      B
                    </button>
                    <button
                      type="button"
                      title="Italic"
                      aria-label="Italic"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => applyFormat("italic")}
                      style={{ fontStyle: "italic", fontFamily: "var(--display)" }}
                    >
                      I
                    </button>
                    <button
                      type="button"
                      title="Toggle Subheading"
                      aria-label="Toggle Subheading"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={applyHeadingToggle}
                      style={{ fontSize: 11, fontWeight: 600 }}
                    >
                      H1
                    </button>
                    <span aria-hidden="true" />
                    <button
                      type="button"
                      title="Toggle Blockquote"
                      aria-label="Toggle Blockquote"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={applyBlockquoteToggle}
                      style={{ fontFamily: "var(--display)", fontSize: 16 }}
                    >
                      &rdquo;
                    </button>
                    <button
                      type="button"
                      title="Link selected text to claim"
                      aria-label="Link selected text to claim"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        captureSelection();
                      }}
                      onClick={openLinkClaimForm}
                    >
                      <Icon name="edit" size={14} />
                    </button>
                    <button
                      type="button"
                      title="Undo"
                      aria-label="Undo"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => applyFormat("undo")}
                      style={{ fontSize: 11, color: "var(--muted)" }}
                    >
                      ↺
                    </button>
                    <button
                      type="button"
                      title="Redo"
                      aria-label="Redo"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => applyFormat("redo")}
                      style={{ fontSize: 11, color: "var(--muted)" }}
                    >
                      ↻
                    </button>
                    <small
                      style={{
                        marginLeft: "auto",
                        color: "var(--muted)",
                        fontSize: 10,
                      }}
                    >
                      {wordCount} {wordCount === 1 ? "word" : "words"}
                    </small>
                  </div>

                  <div className="paper" onMouseUp={captureSelection} onKeyUp={captureSelection}>
                    <p className="kicker">
                      WORKING DRAFT · {projectTitle.toUpperCase()}
                    </p>
                    <EditablePaper
                      key={`${activeSection.id}-${editorRevision}`}
                      initialHtml={activeSection.html}
                      editorRef={editorRef}
                      onHtmlChange={(html) => updateSectionHtml(activeSection.id, html)}
                    />
                  </div>
                </section>

                <aside className="linked-panel">
                  <div className="tabs">
                    <button
                      type="button"
                      className={linkedTab === "claims" ? "active" : undefined}
                      onClick={() => setLinkedTab("claims")}
                    >
                      Linked claims
                    </button>
                    <button
                      type="button"
                      className={linkedTab === "sources" ? "active" : undefined}
                      onClick={() => setLinkedTab("sources")}
                    >
                      Sources
                    </button>
                  </div>

                  {evidenceChecked && (
                    <div className="check-complete">
                      <Icon name="check" size={14} />
                      <span>
                        Evidence check complete: {linkedClaims.length} linked claim
                        {linkedClaims.length === 1 ? "" : "s"} in this draft.
                      </span>
                    </div>
                  )}

                  {linkedTab === "claims" ? (
                    <>
                      {linkedClaims.length === 0 && !showClaimForm && (
                        <div className="linked-card">
                          <span className="tag">No linked claims</span>
                          <h3>Link passages as you write</h3>
                          <p>
                            Highlight text in the draft and click &ldquo;Link selected text to
                            claim +&rdquo; to attach a claim reference.
                          </p>
                        </div>
                      )}

                      {linkedClaims.map((claim) => (
                        <div className="linked-card" key={claim.id}>
                          <span
                            className={`tag ${
                              claim.status === "conflict"
                                ? "tag-rust"
                                : claim.status === "accepted"
                                  ? "tag-green"
                                  : ""
                            }`}
                          >
                            {claim.status === "conflict"
                              ? "Conflicting evidence"
                              : claim.status === "accepted"
                                ? "Accepted claim"
                                : "Needs review"}
                          </span>
                          <h3>
                            {claim.code} · {claim.title}
                          </h3>
                          {claim.quote && <p>&ldquo;{claim.quote}&rdquo;</p>}
                          <button
                            type="button"
                            onClick={() =>
                              setLinkedClaims((prev) => prev.filter((c) => c.id !== claim.id))
                            }
                          >
                            Remove link
                          </button>
                        </div>
                      ))}

                      {showClaimForm && (
                        <div className="linked-card" style={{ background: "var(--white)" }}>
                          <label style={{ fontSize: 10 }}>
                            Claim title
                            <input
                              type="text"
                              value={claimTitle}
                              onChange={(e) => setClaimTitle(e.target.value)}
                              placeholder="Enter claim summary"
                              style={{ padding: "8px 10px", fontSize: 11 }}
                            />
                          </label>
                          <label style={{ fontSize: 10, marginTop: 10 }}>
                            Selected passage
                            <textarea
                              rows={2}
                              value={claimQuote}
                              onChange={(e) => setClaimQuote(e.target.value)}
                              placeholder="Optional excerpt from draft"
                              style={{ padding: "8px 10px", fontSize: 11 }}
                            />
                          </label>
                          <label style={{ fontSize: 10, marginTop: 10 }}>
                            Evidence status
                            <select
                              value={claimStatus}
                              onChange={(e) =>
                                setClaimStatus(e.target.value as LinkedClaim["status"])
                              }
                              style={{ padding: "7px 9px", fontSize: 11 }}
                            >
                              <option value="accepted">Accepted claim</option>
                              <option value="conflict">Conflicting evidence</option>
                              <option value="review">Needs review</option>
                            </select>
                          </label>
                          <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
                            <button
                              type="button"
                              className="button button-primary"
                              onClick={handleSaveLinkedClaim}
                              style={{ minHeight: 34, padding: "0 12px", fontSize: 11 }}
                            >
                              Save link
                            </button>
                            <button
                              type="button"
                              className="button button-ghost"
                              onClick={() => setShowClaimForm(false)}
                              style={{ minHeight: 34, padding: "0 10px", fontSize: 11 }}
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      )}

                      <button
                        type="button"
                        className="button button-secondary"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          captureSelection();
                        }}
                        onClick={openLinkClaimForm}
                      >
                        Link selected text to claim
                        <Icon name="plus" size={14} />
                      </button>

                      <button
                        type="button"
                        className="button button-ghost"
                        onClick={handleDraftFromResearch}
                        style={{ marginTop: 10, fontSize: 10 }}
                      >
                        Draft from accepted research
                      </button>
                    </>
                  ) : (
                    <>
                      {uploadedStyleFile ? (
                        <div className="linked-card">
                          <span className="tag tag-green">Style reference</span>
                          <h3>{uploadedStyleFile}</h3>
                          <p>Attached as writing style reference for this draft.</p>
                        </div>
                      ) : (
                        <div className="linked-card">
                          <span className="tag">No sources yet</span>
                          <h3>Sources pending Stage 1</h3>
                          <p>
                            Once sources are analyzed in Stage 1 for &ldquo;{projectTitle}
                            &rdquo;, they will appear here for citation.
                          </p>
                        </div>
                      )}
                    </>
                  )}
                </aside>
              </div>
            </>
          )}

          {navSection === "Visualize" && (
            <>
              <div className="visuals-head">
                <div className="page-header">
                  <div>
                    <p className="eyebrow">Stage 2 · Visualization workspace</p>
                    <h1>
                      {visualTab === "timeline" ? "Project chronology" : "Entity relationships"}
                    </h1>
                    <p>Turn your accepted research into a clear visual without hiding uncertainty.</p>
                  </div>
                </div>

                <div>
                  <div className="view-tabs" role="tablist" aria-label="Visualization mode">
                    <button
                      type="button"
                      role="tab"
                      aria-selected={visualTab === "timeline"}
                      className={visualTab === "timeline" ? "active" : undefined}
                      onClick={() => setVisualTab("timeline")}
                    >
                      <Icon name="timeline" size={14} />
                      Timeline
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={visualTab === "relationships"}
                      className={visualTab === "relationships" ? "active" : undefined}
                      onClick={() => setVisualTab("relationships")}
                    >
                      <Icon name="graph" size={14} />
                      Relationships
                    </button>
                  </div>

                  <button
                    type="button"
                    className="button button-primary"
                    onClick={() =>
                      openExportView(visualTab === "relationships" ? "relationship" : "timeline")
                    }
                  >
                    Continue to export
                    <Icon name="arrow" size={15} />
                  </button>
                </div>
              </div>

              <div className="visual-controls">
                <label>
                  Visual format
                  <select
                    value={visualTab === "timeline" ? "Historical timeline" : "Relationship map"}
                    onChange={(e) =>
                      setVisualTab(
                        e.target.value === "Relationship map" ? "relationships" : "timeline"
                      )
                    }
                  >
                    <option value="Historical timeline">Historical timeline</option>
                    <option value="Relationship map">Relationship map</option>
                  </select>
                </label>

                <label>
                  Output language
                  <select
                    value={outputLanguage}
                    onChange={(e) => setOutputLanguage(e.target.value)}
                  >
                    <option value="English (UK)">English (UK)</option>
                  </select>
                </label>

                <label className="visual-check">
                  <input
                    type="checkbox"
                    checked={showEvidenceStatus}
                    onChange={(e) => setShowEvidenceStatus(e.target.checked)}
                  />
                  Show evidence state on every item
                </label>

                <label className="visual-check">
                  <input
                    type="checkbox"
                    checked={keepDisputedApproximate}
                    onChange={(e) => setKeepDisputedApproximate(e.target.checked)}
                  />
                  Keep disputed dates visibly approximate
                </label>
              </div>

              <div className="visual-legend">
                <span>
                  <i /> Reviewed date
                </span>
                <span>
                  <i className="dashed" /> Approximate
                </span>
                <span>
                  <i className="rust" /> Disputed
                </span>
                <span>
                  <i className="open" /> Unknown
                </span>
              </div>

              <div className={visualTab === "timeline" ? "timeline-layout" : "graph-view"}>
                {visualTab === "timeline" ? (
                  <div
                    className="timeline-canvas"
                    style={
                      timelineEvents.length === 0
                        ? { display: "flex", alignItems: "center", justifyContent: "center" }
                        : undefined
                    }
                  >
                    {timelineEvents.length === 0 ? (
                      <div className="empty-state">
                        <Icon name="timeline" size={28} />
                        <h3>No timeline events yet</h3>
                        <p>
                          Chronology items extracted from Stage 1 research for &ldquo;{projectTitle}
                          &rdquo; will appear here once research runs.
                        </p>
                      </div>
                    ) : (
                      <>
                        <div className="timeline-line" />
                        {timelineEvents.map((ev) => {
                          const isSelected = selectedEvent?.id === ev.id;
                          const tag = formatEventTag(ev.status);
                          const dateText =
                            ev.status === "disputed" && keepDisputedApproximate
                              ? `${ev.dateLabel} (approx.)`
                              : ev.dateLabel;
                          return (
                            <button
                              type="button"
                              key={ev.id}
                              className={[
                                "timeline-event",
                                ev.status === "disputed" ? "disputed" : "",
                                ev.status === "unknown" || ev.status === "approximate"
                                  ? "unknown"
                                  : "",
                                isSelected ? "selected" : "",
                              ]
                                .filter(Boolean)
                                .join(" ")}
                              onClick={() => setSelectedEventId(ev.id)}
                            >
                              <span className="event-point" />
                              <small>{dateText}</small>
                              <strong>{ev.title}</strong>
                              {showEvidenceStatus && (
                                <span className={`tag ${tag.cls}`}>{tag.label}</span>
                              )}
                            </button>
                          );
                        })}
                      </>
                    )}
                  </div>
                ) : (
                  <div className="graph-canvas">
                    {timelineEvents.length === 0 && linkedClaims.length === 0 ? (
                      <div className="empty-state">
                        <Icon name="graph" size={28} />
                        <h3>No relationship nodes yet</h3>
                        <p>
                          Entities, events, and claims for &ldquo;{projectTitle}&rdquo; will map
                          here once research or timeline events are added.
                        </p>
                      </div>
                    ) : (
                      <svg viewBox="0 0 640 380" role="img" aria-label="Project relationship map">
                        <g className="edges">
                          {timelineEvents.map((_, idx) => {
                            const angle = ((idx + 1) / (timelineEvents.length + 1)) * Math.PI;
                            const x = 120 + idx * 140;
                            const y = 130 + Math.round(Math.sin(angle) * 70);
                            return <path key={`e-${idx}`} d={`M320 190 L${x} ${y}`} />;
                          })}
                        </g>
                        <g className="nodes">
                          <circle cx="320" cy="190" r="32" />
                          {timelineEvents.map((ev, idx) => {
                            const angle = ((idx + 1) / (timelineEvents.length + 1)) * Math.PI;
                            const x = 120 + idx * 140;
                            const y = 130 + Math.round(Math.sin(angle) * 70);
                            return (
                              <circle
                                key={ev.id}
                                cx={x}
                                cy={y}
                                r="22"
                                onClick={() => setSelectedEventId(ev.id)}
                                style={{ cursor: "pointer" }}
                              />
                            );
                          })}
                        </g>
                        <g className="node-labels">
                          <text x="320" y="194">
                            {projectTitle.slice(0, 18)}
                          </text>
                          <text x="320" y="236">
                            PROJECT TOPIC
                          </text>
                          {timelineEvents.map((ev, idx) => {
                            const angle = ((idx + 1) / (timelineEvents.length + 1)) * Math.PI;
                            const x = 120 + idx * 140;
                            const y = 130 + Math.round(Math.sin(angle) * 70);
                            return (
                              <text key={`t-${ev.id}`} x={x} y={y + 38}>
                                {ev.title.slice(0, 20)}
                              </text>
                            );
                          })}
                        </g>
                      </svg>
                    )}
                  </div>
                )}

                <aside className="event-detail">
                  {selectedEvent ? (
                    <>
                      <span className={`tag ${formatEventTag(selectedEvent.status).cls}`}>
                        {formatEventTag(selectedEvent.status).label}
                      </span>
                      <p className="eyebrow" style={{ marginTop: 14 }}>
                        Selected event
                      </p>
                      <h2>{selectedEvent.title}</h2>
                      <p>{selectedEvent.summary}</p>
                      <dl>
                        <div>
                          <dt>Date expression</dt>
                          <dd>{selectedEvent.dateLabel}</dd>
                        </div>
                        <div>
                          <dt>Linked claims</dt>
                          <dd>{selectedEvent.claimsCount} claims</dd>
                        </div>
                        <div>
                          <dt>Source links</dt>
                          <dd>{selectedEvent.sourcesCount} passages</dd>
                        </div>
                      </dl>
                      <button
                        type="button"
                        className="button button-secondary"
                        onClick={() => setNavSection("Research")}
                      >
                        Open research record
                      </button>
                    </>
                  ) : (
                    <>
                      <span className="tag">Awaiting data</span>
                      <p className="eyebrow" style={{ marginTop: 14 }}>
                        Selected event
                      </p>
                      <h2>No event selected</h2>
                      <p>
                        Events and evidence states for &ldquo;{projectTitle}&rdquo; will appear here
                        once Stage 1 research is populated.
                      </p>
                      <dl>
                        <div>
                          <dt>Date expression</dt>
                          <dd>—</dd>
                        </div>
                        <div>
                          <dt>Linked claims</dt>
                          <dd>{linkedClaims.length} claims</dd>
                        </div>
                        <div>
                          <dt>Source links</dt>
                          <dd>0 passages</dd>
                        </div>
                      </dl>
                      <button
                        type="button"
                        className="button button-secondary"
                        onClick={() => setNavSection("Research")}
                      >
                        Open research record
                      </button>
                    </>
                  )}
                </aside>
              </div>
            </>
          )}

          {navSection === "Sources" && (
            <div className="card empty-state">
              <Icon name="folder" size={28} />
              <h3>Sources workspace is waiting on Stage 1</h3>
              <p>
                Search results and approved project records for &ldquo;{projectTitle}&rdquo; will
                populate here after research runs.
              </p>
            </div>
          )}
            </>
          )}
        </main>
      </div>
    );
  }

  return (
    <div className="wizard-screen">
      <header className="wizard-header shell">
        <Brand />
        <button
          type="button"
          onClick={() => router.push("/dashboard")}
          style={{ alignItems: "center" }}
        >
          <Icon name="x" size={14} />
          Save and exit
        </button>
      </header>

      <main className="wizard-main">
        <div className="progress-wrap">
          <div className="progress-labels">
            <span>Research topic</span>
            <span>Your profile</span>
          </div>
          <div className="progress-track">
            <i style={{ width: step === 1 ? "50%" : "100%" }} />
          </div>
          <small>Step {step} of 2</small>
        </div>

        {step === 1 ? (
          <section className="wizard-content wide">
            <p className="eyebrow">Create a project</p>
            <h1>What are you researching?</h1>
            <p>
              Enter a topic, then choose the historical domain that best fits it. You do not need
              to frame a research question.
            </p>

            <label className="topic-field">
              Research topic
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="Babur and early Mughal architecture"
              />
              <small>
                VERIXA will research the context, evidence and competing claims around this topic.
              </small>
            </label>

            <div className="domain-label">
              <span>Choose a sub-domain</span>
              <small>
                {selectedDomain ? `Selected: ${selectedDomain.title}` : "Select a sub-domain"}
              </small>
            </div>

            <div className="choice-grid categories">
              {SUB_DOMAINS.map((domain) => {
                const isSelected = domain.id === selectedId;
                return (
                  <button
                    type="button"
                    key={domain.id}
                    className={isSelected ? "selected" : undefined}
                    aria-pressed={isSelected}
                    onClick={() => setSelectedId(domain.id)}
                  >
                    <span>{domain.id}</span>
                    <strong>{domain.title}</strong>
                    {isSelected && (
                      <i aria-hidden="true">
                        <Icon name="check" size={12} />
                      </i>
                    )}
                  </button>
                );
              })}
            </div>
          </section>
        ) : (
          <section className="wizard-content">
            <p className="eyebrow">Your profile</p>
            <h1>Who are you?</h1>
            <p>
              This personalizes the depth, terminology and guidance—not the standard of evidence.
            </p>

            <div className="choice-grid roles">
              {ROLES.map((role) => {
                const isSelected = role.id === selectedRoleId;
                return (
                  <button
                    type="button"
                    key={role.id}
                    className={isSelected ? "selected" : undefined}
                    aria-pressed={isSelected}
                    onClick={() => setSelectedRoleId(role.id)}
                  >
                    <span>{role.badge}</span>
                    <strong>{role.title}</strong>
                    <small>{role.description}</small>
                    {isSelected && (
                      <i aria-hidden="true">
                        <Icon name="check" size={12} />
                      </i>
                    )}
                  </button>
                );
              })}
            </div>
          </section>
        )}

        <div className="wizard-actions">
          <button
            type="button"
            className="button button-ghost"
            onClick={() => (step === 1 ? router.push("/projects") : setStep(1))}
          >
            Back
          </button>
          {step === 1 ? (
            <button
              type="button"
              className="button button-primary"
              disabled={!selectedDomain}
              onClick={() => setStep(2)}
            >
              Continue
              <Icon name="arrow" size={15} />
            </button>
          ) : (
            <button
              type="button"
              className="button button-primary"
              disabled={!selectedRole}
              onClick={enterWorkspace}
            >
              Create project &amp; research
              <Icon name="arrow" size={15} />
            </button>
          )}
        </div>
      </main>
    </div>
  );
}
