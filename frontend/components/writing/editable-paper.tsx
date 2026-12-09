"use client";

import { useState, type RefObject } from "react";

type EditablePaperProps = {
  initialHtml: string;
  editorRef: RefObject<HTMLDivElement | null>;
  onHtmlChange: (html: string) => void;
};

export function EditablePaper({ initialHtml, editorRef, onHtmlChange }: EditablePaperProps) {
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
