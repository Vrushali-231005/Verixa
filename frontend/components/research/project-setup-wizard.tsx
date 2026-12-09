"use client";

import { Brand } from "@/components/ui/brand";
import { Icon } from "@/components/ui/icon";
import { ROLES, SUB_DOMAINS } from "@/types/new-project";

type ProjectSetupWizardProps = {
  step: 1 | 2;
  topic: string;
  selectedDomainId: string;
  selectedRoleId: string;
  onTopicChange: (value: string) => void;
  onSelectDomain: (id: string) => void;
  onSelectRole: (id: string) => void;
  onSaveAndExit: () => void;
  onBack: () => void;
  onContinue: () => void;
  onCreateProject: () => void;
};

export function ProjectSetupWizard({
  step,
  topic,
  selectedDomainId,
  selectedRoleId,
  onTopicChange,
  onSelectDomain,
  onSelectRole,
  onSaveAndExit,
  onBack,
  onContinue,
  onCreateProject,
}: ProjectSetupWizardProps) {
  const selectedDomain = SUB_DOMAINS.find((d) => d.id === selectedDomainId);
  const selectedRole = ROLES.find((r) => r.id === selectedRoleId);

  return (
    <div className="wizard-screen">
      <header className="wizard-header shell">
        <Brand />
        <button
          type="button"
          onClick={onSaveAndExit}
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
                onChange={(e) => onTopicChange(e.target.value)}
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
                const isSelected = domain.id === selectedDomainId;
                return (
                  <button
                    type="button"
                    key={domain.id}
                    className={isSelected ? "selected" : undefined}
                    aria-pressed={isSelected}
                    onClick={() => onSelectDomain(domain.id)}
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
                    onClick={() => onSelectRole(role.id)}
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
          <button type="button" className="button button-ghost" onClick={onBack}>
            Back
          </button>
          {step === 1 ? (
            <button
              type="button"
              className="button button-primary"
              disabled={!selectedDomain}
              onClick={onContinue}
            >
              Continue
              <Icon name="arrow" size={15} />
            </button>
          ) : (
            <button
              type="button"
              className="button button-primary"
              disabled={!selectedRole}
              onClick={onCreateProject}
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
