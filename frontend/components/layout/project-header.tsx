"use client";

import { Brand } from "@/components/ui/brand";
import { Icon } from "@/components/ui/icon";
import type { NavSection } from "@/types/new-project";

type ProjectHeaderProps = {
  projectTitle: string;
  roleTitle?: string;
  roleBadge: string;
  navSection: NavSection;
  hasActiveTabHighlight: boolean;
  onEditTopic: () => void;
  onSelectNav: (section: NavSection) => void;
};

const NAV_ITEMS: NavSection[] = ["Research", "Write", "Visualize", "Sources"];

export function ProjectHeader({
  projectTitle,
  roleTitle,
  roleBadge,
  navSection,
  hasActiveTabHighlight,
  onEditTopic,
  onSelectNav,
}: ProjectHeaderProps) {
  return (
    <>
      <header className="app-header">
        <div className="app-brand">
          <Brand />
          <span className="app-divider" aria-hidden="true" />
          <button
            type="button"
            className="project-switcher"
            onClick={onEditTopic}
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
            aria-label={roleTitle ? `${roleTitle} profile` : "User profile"}
          >
            {roleBadge}
          </button>
        </div>
      </header>

      <nav className="project-nav" aria-label="Project sections">
        {NAV_ITEMS.map((item) => (
          <button
            type="button"
            key={item}
            className={hasActiveTabHighlight && navSection === item ? "active" : undefined}
            onClick={() => onSelectNav(item)}
          >
            {item}
          </button>
        ))}
      </nav>
    </>
  );
}
