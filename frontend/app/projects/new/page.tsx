"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { ExportWorkspace } from "@/components/evidence/export-workspace";
import { ProjectHeader } from "@/components/layout/project-header";
import { ProjectSetupWizard } from "@/components/research/project-setup-wizard";
import { ResearchStage } from "@/components/research/research-stage";
import { WorkspaceChooser } from "@/components/research/workspace-chooser";
import { Icon } from "@/components/ui/icon";
import { VisualizationWorkspace } from "@/components/visualization/visualization-workspace";
import { WritingWorkspace } from "@/components/writing/writing-workspace";
import {
  buildInitialSections,
  escapeHtml,
  EXPORT_OPTIONS,
  INITIAL_CHECKLIST,
  ROLES,
  SUB_DOMAINS,
  type ChecklistItem,
  type DraftVersion,
  type ExportOptionId,
  type LinkedClaim,
  type NavSection,
  type OutlineSection,
  type ResearchTab,
  type TimelineEventItem,
  type VisualTab,
} from "@/types/new-project";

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
  const [linkedClaims, setLinkedClaims] = useState<LinkedClaim[]>([]);
  const [evidenceChecked, setEvidenceChecked] = useState(false);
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
  const activeSection = sections.find((s) => s.id === activeSectionId) ?? sections[0];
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

  function captureSelection(): string {
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return "";
    const range = selection.getRangeAt(0);
    if (editorRef.current?.contains(range.commonAncestorContainer)) {
      savedRangeRef.current = range.cloneRange();
      return selection.toString().trim();
    }
    return "";
  }

  function handleSaveLinkedClaim({
    title,
    quote,
    status,
  }: {
    title: string;
    quote: string;
    status: LinkedClaim["status"];
  }) {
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
        quote,
        status,
        sectionId: activeSection.id,
      },
      ...prev,
    ]);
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
        <ProjectHeader
          projectTitle={projectTitle}
          roleTitle={selectedRole?.title}
          roleBadge={selectedRole?.badge ?? "R"}
          navSection={navSection}
          hasActiveTabHighlight={!showWorkspaceChoice && !showExportView}
          onEditTopic={() => setStep(1)}
          onSelectNav={(item) => {
            setShowWorkspaceChoice(false);
            setShowExportView(false);
            setNavSection(item);
          }}
        />

        <main className="app-main">
          {showExportView ? (
            <ExportWorkspace
              projectTitle={projectTitle}
              latestVersionLabel={latestVersionLabel}
              outputLanguage={outputLanguage}
              selectedExportId={selectedExportId}
              selectedExportOption={selectedExportOption}
              exportFormat={exportFormat}
              includeAppendix={includeAppendix}
              exportDone={exportDone}
              onBackToWorkspaceChoice={() => {
                setShowExportView(false);
                setShowWorkspaceChoice(true);
              }}
              onSelectExportOption={handleSelectExportOption}
              onChangeExportFormat={(format) => {
                setExportFormat(format);
                setExportDone(false);
              }}
              onToggleIncludeAppendix={(checked) => {
                setIncludeAppendix(checked);
                setExportDone(false);
              }}
              onExportDownload={handleExportDownload}
              onReturnToDashboard={() => router.push("/dashboard")}
            />
          ) : showWorkspaceChoice ? (
            <WorkspaceChooser
              onStartWriting={() => {
                setShowWorkspaceChoice(false);
                setNavSection("Write");
              }}
              onStartVisualizing={() => {
                setShowWorkspaceChoice(false);
                setNavSection("Visualize");
              }}
              onReturnToResearch={() => {
                setShowWorkspaceChoice(false);
                setNavSection("Research");
              }}
            />
          ) : (
            <>
              {navSection === "Research" && (
                <ResearchStage
                  projectTitle={projectTitle}
                  domainTitle={selectedDomain?.title}
                  researchTab={researchTab}
                  checklist={checklist}
                  onSelectResearchTab={setResearchTab}
                  onToggleChecklistItem={toggleChecklistItem}
                  onProceedToWorkspace={() => setShowWorkspaceChoice(true)}
                />
              )}

              {navSection === "Write" && (
                <WritingWorkspace
                  projectTitle={projectTitle}
                  draftSaved={draftSaved}
                  preserveVoice={preserveVoice}
                  uploadedStyleFile={uploadedStyleFile}
                  outputLanguage={outputLanguage}
                  aiDetectorScore={aiDetectorScore}
                  aiModelNotice={aiModelNotice}
                  sections={sections}
                  activeSection={activeSection}
                  editorRevision={editorRevision}
                  linkedClaims={linkedClaims}
                  evidenceChecked={evidenceChecked}
                  versions={versions}
                  editorRef={editorRef}
                  onTogglePreserveVoice={() => setPreserveVoice((v) => !v)}
                  onStyleFileChange={handleStyleFileChange}
                  onOutputLanguageChange={setOutputLanguage}
                  onRunAiCheck={handleRunAiCheck}
                  onCheckAgainstEvidence={() => setEvidenceChecked(true)}
                  onContinueToExport={() => openExportView("report")}
                  onSelectSection={(sectionId) => {
                    setActiveSectionId(sectionId);
                    setEditorRevision((r) => r + 1);
                  }}
                  onAddOutlineSection={addOutlineSection}
                  onSaveVersionSnapshot={saveVersionSnapshot}
                  onRestoreVersion={restoreVersion}
                  onApplyFormat={applyFormat}
                  onApplyHeadingToggle={applyHeadingToggle}
                  onApplyBlockquoteToggle={applyBlockquoteToggle}
                  onCaptureSelection={captureSelection}
                  onUpdateSectionHtml={updateSectionHtml}
                  onSaveLinkedClaim={handleSaveLinkedClaim}
                  onRemoveLinkedClaim={(id) =>
                    setLinkedClaims((prev) => prev.filter((c) => c.id !== id))
                  }
                  onDraftFromResearch={handleDraftFromResearch}
                />
              )}

              {navSection === "Visualize" && (
                <VisualizationWorkspace
                  projectTitle={projectTitle}
                  outputLanguage={outputLanguage}
                  visualTab={visualTab}
                  showEvidenceStatus={showEvidenceStatus}
                  keepDisputedApproximate={keepDisputedApproximate}
                  timelineEvents={timelineEvents}
                  selectedEvent={selectedEvent}
                  linkedClaimsCount={linkedClaims.length}
                  onSelectVisualTab={setVisualTab}
                  onOutputLanguageChange={setOutputLanguage}
                  onToggleEvidenceStatus={setShowEvidenceStatus}
                  onToggleKeepDisputedApproximate={setKeepDisputedApproximate}
                  onSelectEvent={setSelectedEventId}
                  onContinueToExport={() =>
                    openExportView(visualTab === "relationships" ? "relationship" : "timeline")
                  }
                  onOpenResearchRecord={() => setNavSection("Research")}
                />
              )}

              {navSection === "Sources" && (
                <div className="card empty-state">
                  <Icon name="folder" size={28} />
                  <h3>Sources workspace is waiting on Stage 1</h3>
                  <p>
                    Search results and approved project records for &ldquo;{projectTitle}&rdquo;
                    will populate here after research runs.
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
    <ProjectSetupWizard
      step={step}
      topic={topic}
      selectedDomainId={selectedId}
      selectedRoleId={selectedRoleId}
      onTopicChange={setTopic}
      onSelectDomain={setSelectedId}
      onSelectRole={setSelectedRoleId}
      onSaveAndExit={() => router.push("/dashboard")}
      onBack={() => (step === 1 ? router.push("/projects") : setStep(1))}
      onContinue={() => setStep(2)}
      onCreateProject={enterWorkspace}
    />
  );
}
