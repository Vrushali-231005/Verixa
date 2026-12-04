import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { Brand } from "@/components/ui/brand";
import { Footer } from "@/footer";
import { Icon } from "@/components/ui/icon";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Dashboard – VERIXA" };

// Sample data — replace with Supabase queries once backend tables are ready.
const projects = [
  {
    id: "1",
    domain: "Heritage & Material Culture",
    title: "Mughal Architecture Inquiry",
    question: "What can the surviving record establish about patronage and construction?",
    sources: 18,
    needReview: 6,
    edited: "Today, 10:42",
  },
  {
    id: "2",
    domain: "Cartography & Exploration",
    title: "Networks of Early Navigation",
    question: "How did recorded knowledge move between Mediterranean port cities?",
    sources: 11,
    needReview: 3,
    edited: "Yesterday",
  },
];

const reviewItems = [
  { label: "Conflicting claims", note: "3 claims have differing accounts", count: 3, dot: "rust" },
  { label: "Uncertain dates", note: "2 events need date review", count: 2, dot: "" },
  { label: "Unsupported draft text", note: "4 passages lack linked evidence", count: 4, dot: "green" },
];

export default function DashboardPage() {
  return (
    <div className="dashboard-screen">
      <Suspense fallback={<DashboardHeader />}>
        <DashboardContent />
      </Suspense>
    </div>
  );
}

function DashboardHeader({ firstName }: { firstName?: string }) {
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

// Depends on the signed-in user, so it renders at request time (inside <Suspense>).
async function DashboardContent() {
  await connection();

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const fullName = (user.user_metadata?.full_name as string | undefined)?.trim();
  const firstName = fullName ? fullName.split(/\s+/)[0] : (user.email?.split("@")[0] ?? "there");
  const openItems = reviewItems.reduce((n, r) => n + r.count, 0);

  return (
    <>
      <DashboardHeader firstName={firstName} />
      <main className="shell dashboard-main">
        <div className="page-header">
          <div>
            <h1>Your research workspace</h1>
            <p>Continue an inquiry, review unresolved evidence, or start a new project.</p>
          </div>
          <Link href="/projects" className="button button-primary page-action">
            Create research project <Icon name="plus" size={16} />
          </Link>
        </div>

        <div className="dashboard-grid">
          <section>
            <div className="section-label">
              <h2>Recent projects</h2>
              <Link href="/project" className="text-action">
                View all
              </Link>
            </div>

            <div className="project-list">
              {projects.map((p) => (
                <Link
                  key={p.id}
                  href={`/project/${p.id}`}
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
                      <span className="review-count">{p.needReview} need review</span>
                      <span>Edited {p.edited}</span>
                    </div>
                  </div>
                  <Icon name="chevron" size={18} />
                </Link>
              ))}
            </div>
          </section>

          <aside className="review-panel">
            <div className="panel-heading">
              <div>
                <p className="eyebrow">Needs review</p>
                <h2>{openItems} open items</h2>
              </div>
              <span className="count-badge">{openItems}</span>
            </div>
            {reviewItems.map((r) => (
              <button type="button" key={r.label}>
                <span className={`dot ${r.dot}`} />
                <span>
                  <strong>{r.label}</strong>
                  <small>{r.note}</small>
                </span>
                <span>{r.count}</span>
              </button>
            ))}
          </aside>
        </div>
      </main>
      <Footer />
    </>
  );
}