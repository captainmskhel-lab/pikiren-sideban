import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import EmptyState from "@/components/EmptyState";
import { formatRelative, previewText } from "@/lib/utils";
import { STATUS_LABELS, type Item } from "@/lib/types";
import NewProjectButton from "./NewProjectButton";

export const metadata = { title: "Projects · Pikiren Sideban" };

function statusBadge(status: Item["status"]) {
  if (status === "active") return "badge-accent";
  if (status === "paused") return "badge-amber";
  return "badge-muted";
}

export default async function ProjectsPage() {
  const supabase = createClient();
  const { data } = await supabase
    .from("items")
    .select("*")
    .eq("type", "project")
    .order("status", { ascending: true })
    .order("updated_at", { ascending: false });
  const projects = (data ?? []) as Item[];

  return (
    <div className="space-y-7">
      <header className="flex items-end justify-between gap-3">
        <div className="space-y-1.5">
          <p className="label">Sedang dikerjakan</p>
          <h2 className="font-serif text-[28px] md:text-[34px] tracking-tight leading-[1.1]">
            Projects
          </h2>
        </div>
        <NewProjectButton />
      </header>

      {projects.length === 0 ? (
        <EmptyState
          title="Belum ada project aktif."
          description="Mulai dari hal kecil yang sedang kamu kerjakan."
        />
      ) : (
        <div className="grid gap-2.5">
          {projects.map((p) => (
            <Link
              key={p.id}
              href={`/projects/${p.id}`}
              className="card-interactive block p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <p className="font-medium text-[15px] text-ink">{p.title || "Tanpa judul"}</p>
                <span className={statusBadge(p.status)}>
                  {p.status ? STATUS_LABELS[p.status] : "—"}
                </span>
              </div>
              {p.next_action && (
                <div className="mt-3 rounded-xl border border-accent/15 bg-accent-tint px-3.5 py-2.5">
                  <p className="text-[10px] uppercase tracking-[0.16em] text-accent/90">Lanjut Apa?</p>
                  <p className="text-[13.5px] text-ink-soft mt-1 leading-relaxed">
                    {previewText(p.next_action, 200)}
                  </p>
                </div>
              )}
              <p className="mt-2.5 text-[11px] text-ink-faint tracking-wide">
                Diperbarui {formatRelative(p.updated_at)}
              </p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
