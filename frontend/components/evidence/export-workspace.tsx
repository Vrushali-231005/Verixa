"use client";

import { Icon } from "@/components/ui/icon";
import { EXPORT_OPTIONS, type ExportOption, type ExportOptionId } from "@/types/new-project";

type ExportWorkspaceProps = {
  projectTitle: string;
  latestVersionLabel: string;
  outputLanguage: string;
  selectedExportId: ExportOptionId;
  selectedExportOption: ExportOption;
  exportFormat: string;
  includeAppendix: boolean;
  exportDone: boolean;
  onBackToWorkspaceChoice: () => void;
  onSelectExportOption: (id: ExportOptionId) => void;
  onChangeExportFormat: (format: string) => void;
  onToggleIncludeAppendix: (checked: boolean) => void;
  onExportDownload: () => void;
  onReturnToDashboard: () => void;
};

export function ExportWorkspace({
  projectTitle,
  latestVersionLabel,
  outputLanguage,
  selectedExportId,
  selectedExportOption,
  exportFormat,
  includeAppendix,
  exportDone,
  onBackToWorkspaceChoice,
  onSelectExportOption,
  onChangeExportFormat,
  onToggleIncludeAppendix,
  onExportDownload,
  onReturnToDashboard,
}: ExportWorkspaceProps) {
  return (
    <section className="export-wrap">
      <button type="button" className="back-link" onClick={onBackToWorkspaceChoice}>
        &larr; Back to workspace choice
      </button>

      <div className="page-header">
        <div>
          <p className="eyebrow">Stage 3 · Final product</p>
          <h1>Export your finished work</h1>
          <p>
            Choose the final format for your writing or visualization. Evidence notices and source
            links remain attached.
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
                onClick={() => onSelectExportOption(option.id)}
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
              onChange={(e) => onChangeExportFormat(e.target.value)}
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
              onChange={(e) => onToggleIncludeAppendix(e.target.checked)}
            />
            Include source and evidence appendix
          </label>

          <button type="button" className="button button-primary" onClick={onExportDownload}>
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
        <button type="button" onClick={onReturnToDashboard}>
          Return to dashboard
          <Icon name="arrow" size={14} />
        </button>
      </div>
    </section>
  );
}
