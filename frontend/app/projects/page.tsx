import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { Brand } from "@/components/ui/brand";
import { Footer } from "@/footer";
import { Icon } from "@/components/ui/icon";
import { NextMoves } from "@/app/projects/nextmoves";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Projects – VERIXA" };

// Dummy data — replace with Supabase query later.
const projects = [
  {
    id: "1",
    domain: "Heritage & Material Culture",
    title: "Mughal Architecture Inquiry",
    question: "What can the surviving record establish about patronage and construction?",
    sources: 18,
    tasksDone: 3,
    tasksTotal: 5,
    aiUsagePercent: 22,
    edited: "Today, 10:42",
  },
  {
    id: "2",
    domain: "Cartography & Exploration",
    title: "Networks of Early Navigation",
    question: "How did recorded knowledge move between Mediterranean port cities?",
    sources: 11,
    tasksDone: 1,
    tasksTotal: 4,
    aiUsagePercent: 8,
    edited: "Yesterday",
  },
  {
    id: "3",
    domain: "Historical Events & Social Movements",
    title: "Salt March: Accounts and Aftermath",
    question: "How do contemporary reports differ on the scale and impact of the march?",
    sources: 7,
    tasksDone: 6,
    tasksTotal: 6,
    aiUsagePercent: 0,
    edited: "2 Dec",
  },
];

export default function ProjectPage() {
  return (
    <div className="dashboard-screen">
      <Suspense fallback={<Header />}>
        <ProjectContent />
      </Suspense>
    </div>
  );
}

function Header({ firstName }: { firstName?: string }) {
  return (
    <header className="dash-header shell">
      <Brand />
      {firstName && (
        <div className="dash-user">
          <span className="dash-greeting">Hi, {firstName}</span>
          <span className="dash-avatar" aria-hidden="true">
            {firstName.charAt(0).toUpperCase()}
          </span>
          <SignOutButton />
        </div>
      )}
    </header>
  );
}

async function ProjectContent() {
  await connection();

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const fullName = (user.user_metadata?.full_name as string | undefined)?.trim();
  const firstName = fullName ? fullName.split(/\s+/)[0] : (user.email?.split("@")[0] ?? "there");

  return (
    <>
      <Header firstName={firstName} />
      <main className="shell dashboard-main">
        <div className="page-header">
          <div>
            <h1>Your projects</h1>
            <p>Reopen a research project or start a new inquiry.</p>
          </div>
          <Link href="/projects/new" className="button button-primary page-action">
            New project <Icon name="plus" size={16} />
          </Link>
        </div>

        <div className="dashboard-grid">
          <div className="project-list">
            {projects.map((p) => (
              <Link
                key={p.id}
                href={`/projects/${p.id}`}
                className="project-card"
                style={{ textDecoration: "none", color: "inherit" }}
              >
                <span className="project-icon">
                  <Icon name="folder" size={22} />
                </span>
                <div className="project-info">
                  <span className="tag">{p.domain}</span>
                  <h3>{p.title}</h3>
                  <p>{p.question}</p>
                  <div className="project-meta">
                    <span>{p.sources} sources</span>
                    <span className="review-count">
                      {p.tasksDone}/{p.tasksTotal} tasks done{p.tasksDone === p.tasksTotal ? " ✓" : ""}
                    </span>
                    <span>AI used: {p.aiUsagePercent}%</span>
                    <span>Edited {p.edited}</span>
                  </div>
                </div>
                <Icon name="chevron" size={18} />
              </Link>
            ))}
          </div>

          <NextMoves projects={projects.map((p) => ({ id: p.id, title: p.title }))} />
        </div>
      </main>
      <Footer />
    </>
  );
}