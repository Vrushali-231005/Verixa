"use client";

import { useState } from "react";

type Project = { id: string; title: string };
type Move = { id: number; label: string; project: string; done: boolean };

const chevron = (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
        <path d="M2.5 4.5 6 8l3.5-3.5" />
    </svg>
);

export function NextMoves({ projects }: { projects: Project[] }) {
    const [moves, setMoves] = useState<Move[]>([]);
    const [text, setText] = useState("");
    const [project, setProject] = useState(projects[0]?.title ?? "");

    const left = moves.filter((m) => !m.done).length;

    function add() {
        if (!text.trim()) return;
        setMoves([{ id: Date.now(), label: text.trim(), project, done: false }, ...moves]);
        setText("");
    }

    function toggle(id: number) {
        setMoves(moves.map((m) => (m.id === id ? { ...m, done: !m.done } : m)));
    }

    return (
        <aside className="review-panel">
            <p className="eyebrow">Your research queue</p>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                <h2>Side quests</h2>
                <small style={{ color: "var(--muted)", fontSize: 11 }}>{left} to go</small>
            </div>

            {/* Composer: writing on top, project + add below */}
            <div style={{ margin: "20px 0 8px", padding: 16, background: "var(--white)", border: "1px solid var(--sand)" }}>
                <input
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && add()}
                    placeholder="What's your next move?"
                    style={{
                        padding: "4px 0 12px",
                        border: 0,
                        borderBottom: "1px solid var(--sand)",
                        background: "transparent",
                        fontFamily: "var(--display)",
                        fontSize: 18,
                    }}
                />
                <div style={{ marginTop: 14, display: "flex", gap: 10, alignItems: "center" }}>
                    <div style={{ position: "relative", flex: 1, minWidth: 0 }}>
                        <select
                            value={project}
                            onChange={(e) => setProject(e.target.value)}
                            aria-label="Project"
                            style={{
                                appearance: "none",
                                WebkitAppearance: "none",
                                padding: "9px 30px 9px 12px",
                                border: "1px solid var(--sage-dark)",
                                background: "var(--sage)",
                                color: "var(--forest)",
                                fontSize: 11,
                                fontWeight: 600,
                                textOverflow: "ellipsis",
                            }}
                        >
                            {projects.map((p) => (
                                <option key={p.id}>{p.title}</option>
                            ))}
                        </select>
                        <span
                            style={{
                                position: "absolute",
                                right: 11,
                                top: "50%",
                                transform: "translateY(-50%)",
                                color: "var(--forest)",
                                pointerEvents: "none",
                                display: "flex",
                            }}
                        >
                            {chevron}
                        </span>
                    </div>
                    <button
                        type="button"
                        className="button button-primary"
                        onClick={add}
                        disabled={!text.trim()}
                        style={{ minHeight: 38, padding: "0 16px" }}
                    >
                        Add
                    </button>
                </div>
            </div>

            {moves.length === 0 && (
                <p style={{ margin: "18px 0 0", color: "var(--muted)", font: "italic 15px var(--display)" }}>
                    Nothing queued yet. Write your first move.
                </p>
            )}

            {moves.map((m) => (
                <div
                    key={m.id}
                    style={{
                        display: "grid",
                        gridTemplateColumns: "22px 1fr",
                        gap: 12,
                        alignItems: "start",
                        padding: "15px 0",
                        borderBottom: "1px solid var(--sand-light)",
                        opacity: m.done ? 0.65 : 1,
                    }}
                >
                    <button
                        type="button"
                        onClick={() => toggle(m.id)}
                        aria-label={m.done ? "Mark as not done" : "Mark as done"}
                        style={{
                            width: 22,
                            height: 22,
                            padding: 0,
                            display: "grid",
                            placeItems: "center",
                            borderRadius: "50%",
                            border: "1.5px solid var(--forest)",
                            background: m.done ? "var(--forest)" : "transparent",
                            color: "var(--paper)",
                        }}
                    >
                        {m.done && (
                            <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                                <path d="m2.5 6.3 2.4 2.4 4.6-5" />
                            </svg>
                        )}
                    </button>
                    <div>
                        <span
                            style={{
                                display: "block",
                                font: "16px/1.4 var(--display)",
                                textDecoration: m.done ? "line-through" : "none",
                                textDecorationColor: "var(--rust)",
                                textDecorationThickness: 2,
                                color: m.done ? "var(--muted)" : "var(--forest-dark)",
                            }}
                        >
                            {m.label}
                        </span>
                        <span className="tag" style={{ marginTop: 8 }}>
                            {m.project}
                        </span>
                    </div>
                </div>
            ))}
        </aside>
    );
}