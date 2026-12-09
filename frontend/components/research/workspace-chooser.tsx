"use client";

import { Icon } from "@/components/ui/icon";

type WorkspaceChooserProps = {
  onStartWriting: () => void;
  onStartVisualizing: () => void;
  onReturnToResearch: () => void;
};

export function WorkspaceChooser({
  onStartWriting,
  onStartVisualizing,
  onReturnToResearch,
}: WorkspaceChooserProps) {
  return (
    <section className="choose-wrap">
      <p className="eyebrow">Stage 2 · Create</p>
      <h1>Choose your workspace</h1>
      <p>
        Your accepted research, sources and unresolved warnings will stay connected in either
        format.
      </p>

      <div className="workspace-options">
        <button type="button" onClick={onStartWriting}>
          <span>
            <Icon name="edit" size={22} />
          </span>
          <small>Long-form output</small>
          <h2>Writing workspace</h2>
          <p>
            Create an editable research paper, article or narrative with evidence-linked claims and
            voice controls.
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

        <button type="button" onClick={onStartVisualizing}>
          <span>
            <Icon name="graph" size={22} />
          </span>
          <small>Visual output</small>
          <h2>Visualization workspace</h2>
          <p>Turn the accepted record into an evidence-linked timeline or relationship map.</p>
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

      <button type="button" className="back-link" onClick={onReturnToResearch}>
        &larr; Return to research review
      </button>
    </section>
  );
}
