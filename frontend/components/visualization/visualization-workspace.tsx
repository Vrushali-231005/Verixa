"use client";

import { Icon } from "@/components/ui/icon";
import {
  formatEventTag,
  type TimelineEventItem,
  type VisualTab,
} from "@/types/new-project";

type VisualizationWorkspaceProps = {
  projectTitle: string;
  outputLanguage: string;
  visualTab: VisualTab;
  showEvidenceStatus: boolean;
  keepDisputedApproximate: boolean;
  timelineEvents: TimelineEventItem[];
  selectedEvent: TimelineEventItem | null;
  linkedClaimsCount: number;
  onSelectVisualTab: (tab: VisualTab) => void;
  onOutputLanguageChange: (language: string) => void;
  onToggleEvidenceStatus: (checked: boolean) => void;
  onToggleKeepDisputedApproximate: (checked: boolean) => void;
  onSelectEvent: (id: string) => void;
  onContinueToExport: () => void;
  onOpenResearchRecord: () => void;
};

export function VisualizationWorkspace({
  projectTitle,
  outputLanguage,
  visualTab,
  showEvidenceStatus,
  keepDisputedApproximate,
  timelineEvents,
  selectedEvent,
  linkedClaimsCount,
  onSelectVisualTab,
  onOutputLanguageChange,
  onToggleEvidenceStatus,
  onToggleKeepDisputedApproximate,
  onSelectEvent,
  onContinueToExport,
  onOpenResearchRecord,
}: VisualizationWorkspaceProps) {
  return (
    <>
      <div className="visuals-head">
        <div className="page-header">
          <div>
            <p className="eyebrow">Stage 2 · Visualization workspace</p>
            <h1>{visualTab === "timeline" ? "Project chronology" : "Entity relationships"}</h1>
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
              onClick={() => onSelectVisualTab("timeline")}
            >
              <Icon name="timeline" size={14} />
              Timeline
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={visualTab === "relationships"}
              className={visualTab === "relationships" ? "active" : undefined}
              onClick={() => onSelectVisualTab("relationships")}
            >
              <Icon name="graph" size={14} />
              Relationships
            </button>
          </div>

          <button type="button" className="button button-primary" onClick={onContinueToExport}>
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
              onSelectVisualTab(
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
          <select value={outputLanguage} onChange={(e) => onOutputLanguageChange(e.target.value)}>
            <option value="English (UK)">English (UK)</option>
          </select>
        </label>

        <label className="visual-check">
          <input
            type="checkbox"
            checked={showEvidenceStatus}
            onChange={(e) => onToggleEvidenceStatus(e.target.checked)}
          />
          Show evidence state on every item
        </label>

        <label className="visual-check">
          <input
            type="checkbox"
            checked={keepDisputedApproximate}
            onChange={(e) => onToggleKeepDisputedApproximate(e.target.checked)}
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
                        ev.status === "unknown" || ev.status === "approximate" ? "unknown" : "",
                        isSelected ? "selected" : "",
                      ]
                        .filter(Boolean)
                        .join(" ")}
                      onClick={() => onSelectEvent(ev.id)}
                    >
                      <span className="event-point" />
                      <small>{dateText}</small>
                      <strong>{ev.title}</strong>
                      {showEvidenceStatus && <span className={`tag ${tag.cls}`}>{tag.label}</span>}
                    </button>
                  );
                })}
              </>
            )}
          </div>
        ) : (
          <div className="graph-canvas">
            {timelineEvents.length === 0 && linkedClaimsCount === 0 ? (
              <div className="empty-state">
                <Icon name="graph" size={28} />
                <h3>No relationship nodes yet</h3>
                <p>
                  Entities, events, and claims for &ldquo;{projectTitle}&rdquo; will map here once
                  research or timeline events are added.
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
                        onClick={() => onSelectEvent(ev.id)}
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
                onClick={onOpenResearchRecord}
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
                Events and evidence states for &ldquo;{projectTitle}&rdquo; will appear here once
                Stage 1 research is populated.
              </p>
              <dl>
                <div>
                  <dt>Date expression</dt>
                  <dd>—</dd>
                </div>
                <div>
                  <dt>Linked claims</dt>
                  <dd>{linkedClaimsCount} claims</dd>
                </div>
                <div>
                  <dt>Source links</dt>
                  <dd>0 passages</dd>
                </div>
              </dl>
              <button
                type="button"
                className="button button-secondary"
                onClick={onOpenResearchRecord}
              >
                Open research record
              </button>
            </>
          )}
        </aside>
      </div>
    </>
  );
}
