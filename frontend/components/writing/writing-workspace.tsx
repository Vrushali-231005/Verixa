"use client";

import { useState, type ChangeEvent, type RefObject } from "react";
import { Icon } from "@/components/ui/icon";
import { EditablePaper } from "@/components/writing/editable-paper";
import {
  countWordsFromHtml,
  type DraftVersion,
  type LinkedClaim,
  type LinkedTab,
  type OutlineSection,
} from "@/types/new-project";

type WritingWorkspaceProps = {
  projectTitle: string;
  draftSaved: boolean;
  preserveVoice: boolean;
  uploadedStyleFile: string | null;
  outputLanguage: string;
  aiDetectorScore: number | null;
  aiModelNotice: boolean;
  sections: OutlineSection[];
  activeSection: OutlineSection;
  editorRevision: number;
  linkedClaims: LinkedClaim[];
  evidenceChecked: boolean;
  versions: DraftVersion[];
  editorRef: RefObject<HTMLDivElement | null>;
  onTogglePreserveVoice: () => void;
  onStyleFileChange: (e: ChangeEvent<HTMLInputElement>) => void;
  onOutputLanguageChange: (language: string) => void;
  onRunAiCheck: () => void;
  onCheckAgainstEvidence: () => void;
  onContinueToExport: () => void;
  onSelectSection: (sectionId: string) => void;
  onAddOutlineSection: () => void;
  onSaveVersionSnapshot: () => void;
  onRestoreVersion: (version: DraftVersion) => void;
  onApplyFormat: (command: string, value?: string) => void;
  onApplyHeadingToggle: () => void;
  onApplyBlockquoteToggle: () => void;
  onCaptureSelection: () => string;
  onUpdateSectionHtml: (sectionId: string, html: string) => void;
  onSaveLinkedClaim: (claim: {
    title: string;
    quote: string;
    status: LinkedClaim["status"];
  }) => void;
  onRemoveLinkedClaim: (id: string) => void;
  onDraftFromResearch: () => void;
};

export function WritingWorkspace({
  projectTitle,
  draftSaved,
  preserveVoice,
  uploadedStyleFile,
  outputLanguage,
  aiDetectorScore,
  aiModelNotice,
  sections,
  activeSection,
  editorRevision,
  linkedClaims,
  evidenceChecked,
  versions,
  editorRef,
  onTogglePreserveVoice,
  onStyleFileChange,
  onOutputLanguageChange,
  onRunAiCheck,
  onCheckAgainstEvidence,
  onContinueToExport,
  onSelectSection,
  onAddOutlineSection,
  onSaveVersionSnapshot,
  onRestoreVersion,
  onApplyFormat,
  onApplyHeadingToggle,
  onApplyBlockquoteToggle,
  onCaptureSelection,
  onUpdateSectionHtml,
  onSaveLinkedClaim,
  onRemoveLinkedClaim,
  onDraftFromResearch,
}: WritingWorkspaceProps) {
  const [linkedTab, setLinkedTab] = useState<LinkedTab>("claims");
  const [showClaimForm, setShowClaimForm] = useState(false);
  const [claimQuote, setClaimQuote] = useState("");
  const [claimTitle, setClaimTitle] = useState("");
  const [claimStatus, setClaimStatus] = useState<LinkedClaim["status"]>("accepted");
  const [showHistory, setShowHistory] = useState(false);

  const wordCount = countWordsFromHtml(activeSection.html);

  function openLinkClaimForm() {
    const selectedText = onCaptureSelection();
    if (selectedText) setClaimQuote(selectedText);
    setShowClaimForm(true);
    setLinkedTab("claims");
  }

  function submitClaimForm() {
    const title = claimTitle.trim() || claimQuote.trim();
    if (!title) return;
    onSaveLinkedClaim({ title, quote: claimQuote.trim(), status: claimStatus });
    setClaimTitle("");
    setClaimQuote("");
    setShowClaimForm(false);
  }

  function handleSelectionCapture() {
    const selectedText = onCaptureSelection();
    if (selectedText) setClaimQuote(selectedText);
  }

  return (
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
            onClick={onCheckAgainstEvidence}
          >
            Check against evidence
          </button>
          <button type="button" className="button button-primary" onClick={onContinueToExport}>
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
            onClick={onTogglePreserveVoice}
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
          <input type="file" accept=".docx,.pdf,.txt" onChange={onStyleFileChange} />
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
          <select value={outputLanguage} onChange={(e) => onOutputLanguageChange(e.target.value)}>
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
          onClick={onRunAiCheck}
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
              onClick={() => onSelectSection(section.id)}
            >
              <span>{section.number}</span>
              {section.title}
            </button>
          ))}

          <button
            type="button"
            onClick={onAddOutlineSection}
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
                onClick={onSaveVersionSnapshot}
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
                    onClick={() => onRestoreVersion(ver)}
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
              onClick={() => onApplyFormat("bold")}
              style={{ fontWeight: 700 }}
            >
              B
            </button>
            <button
              type="button"
              title="Italic"
              aria-label="Italic"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => onApplyFormat("italic")}
              style={{ fontStyle: "italic", fontFamily: "var(--display)" }}
            >
              I
            </button>
            <button
              type="button"
              title="Toggle Subheading"
              aria-label="Toggle Subheading"
              onMouseDown={(e) => e.preventDefault()}
              onClick={onApplyHeadingToggle}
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
              onClick={onApplyBlockquoteToggle}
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
                handleSelectionCapture();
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
              onClick={() => onApplyFormat("undo")}
              style={{ fontSize: 11, color: "var(--muted)" }}
            >
              ↺
            </button>
            <button
              type="button"
              title="Redo"
              aria-label="Redo"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => onApplyFormat("redo")}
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

          <div className="paper" onMouseUp={handleSelectionCapture} onKeyUp={handleSelectionCapture}>
            <p className="kicker">WORKING DRAFT · {projectTitle.toUpperCase()}</p>
            <EditablePaper
              key={`${activeSection.id}-${editorRevision}`}
              initialHtml={activeSection.html}
              editorRef={editorRef}
              onHtmlChange={(html) => onUpdateSectionHtml(activeSection.id, html)}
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
                    Highlight text in the draft and click &ldquo;Link selected text to claim
                    +&rdquo; to attach a claim reference.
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
                  <button type="button" onClick={() => onRemoveLinkedClaim(claim.id)}>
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
                      onChange={(e) => setClaimStatus(e.target.value as LinkedClaim["status"])}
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
                      onClick={submitClaimForm}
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
                  handleSelectionCapture();
                }}
                onClick={openLinkClaimForm}
              >
                Link selected text to claim
                <Icon name="plus" size={14} />
              </button>

              <button
                type="button"
                className="button button-ghost"
                onClick={onDraftFromResearch}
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
                    Once sources are analyzed in Stage 1 for &ldquo;{projectTitle}&rdquo;, they will
                    appear here for citation.
                  </p>
                </div>
              )}
            </>
          )}
        </aside>
      </div>
    </>
  );
}
