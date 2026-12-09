"use client";

import { Icon } from "@/components/ui/icon";
import type { ChecklistItem, ResearchTab } from "@/types/new-project";

type ResearchStageProps = {
  projectTitle: string;
  domainTitle?: string;
  researchTab: ResearchTab;
  checklist: ChecklistItem[];
  onSelectResearchTab: (tab: ResearchTab) => void;
  onToggleChecklistItem: (id: string) => void;
  onProceedToWorkspace: () => void;
};

export function ResearchStage({
  projectTitle,
  domainTitle,
  researchTab,
  checklist,
  onSelectResearchTab,
  onToggleChecklistItem,
  onProceedToWorkspace,
}: ResearchStageProps) {
  const reviewedCount = checklist.filter((item) => item.accepted).length;

  return (
    <>
      <div className="research-header">
        <div>
          <p className="eyebrow">Stage 1 · Research</p>
          <h1>{projectTitle}</h1>
          <p>
            VERIXA will organize the context, evidence and competing claims around your topic once
            research is run.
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
            Context, claims and sources for this project will appear here after search data is
            generated.
          </span>
        </p>
      </div>

      <div className="research-tabs" role="tablist" aria-label="Research views">
        <button
          type="button"
          role="tab"
          aria-selected={researchTab === "brief"}
          className={researchTab === "brief" ? "active" : undefined}
          onClick={() => onSelectResearchTab("brief")}
        >
          Research brief
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={researchTab === "claims"}
          className={researchTab === "claims" ? "active" : undefined}
          onClick={() => onSelectResearchTab("claims")}
        >
          Claims &amp; conflicts
          <span>0</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={researchTab === "highlights"}
          className={researchTab === "highlights" ? "active" : undefined}
          onClick={() => onSelectResearchTab("highlights")}
        >
          Evidence highlights
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={researchTab === "sources"}
          className={researchTab === "sources" ? "active" : undefined}
          onClick={() => onSelectResearchTab("sources")}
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
                  No research brief has been generated for this topic yet. Once search results are
                  loaded, VERIXA will separate documented context, competing claims and source
                  attribution limits here.
                </p>

                <div className="key-context">
                  <div>
                    <small>Period</small>
                    <strong>Pending research</strong>
                  </div>
                  <div>
                    <small>Domain</small>
                    <strong>{domainTitle ?? "—"}</strong>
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
                    Supporting context and established historical records for your topic will
                    appear here after research runs.
                  </p>
                  <button type="button" onClick={() => onSelectResearchTab("highlights")}>
                    See evidence <Icon name="arrow" size={13} />
                  </button>
                </article>

                <article>
                  <span className="tag tag-rust">Conflict found</span>
                  <h3>No conflicts identified yet</h3>
                  <p>
                    Competing accounts and attribution differences will appear here once sources are
                    analyzed.
                  </p>
                  <button type="button" onClick={() => onSelectResearchTab("claims")}>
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
                Claims and conflicting source accounts for &ldquo;{projectTitle}&rdquo; will appear
                here once search data is available.
              </p>
            </div>
          )}

          {researchTab === "highlights" && (
            <div className="card empty-state">
              <Icon name="document" size={26} />
              <h3>No evidence highlights yet</h3>
              <p>
                Key passages extracted for &ldquo;{projectTitle}&rdquo; will appear here once
                sources are analyzed.
              </p>
            </div>
          )}

          {researchTab === "sources" && (
            <div className="card empty-state">
              <Icon name="book" size={26} />
              <h3>No sources analyzed yet</h3>
              <p>
                Primary and secondary sources gathered for &ldquo;{projectTitle}&rdquo; will
                appear here after research runs.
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
              onClick={() => onToggleChecklistItem(item.id)}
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
            <p>You can continue with unresolved items. VERIXA will preserve their warnings.</p>
          </div>

          <button
            type="button"
            className="button button-primary"
            onClick={onProceedToWorkspace}
          >
            Proceed to workspace
            <Icon name="arrow" size={15} />
          </button>
        </aside>
      </div>
    </>
  );
}
