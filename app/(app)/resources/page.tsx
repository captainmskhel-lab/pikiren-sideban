import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import EmptyState from "@/components/EmptyState";
import { formatRelative, previewText } from "@/lib/utils";
import type { Item } from "@/lib/types";
import NewItemButton from "@/components/NewItemButton";

export const metadata = { title: "Resources · Pikiren Sideban" };

function hostOf(url: string | null) {
  if (!url) return null;
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return null;
  }
}

export default async function ResourcesPage() {
  const supabase = createClient();
  const { data } = await supabase
    .from("items")
    .select("*")
    .eq("type", "resource")
    .order("updated_at", { ascending: false });
  const resources = (data ?? []) as Item[];

  return (
    <div className="space-y-7">
      <header className="flex items-end justify-between gap-3">
        <div className="space-y-1.5">
          <p className="label">Referensi · link eksternal</p>
          <h2 className="font-serif text-[28px] md:text-[34px] tracking-tight leading-[1.1]">
            Resources
          </h2>
        </div>
        <NewItemButton type="resource" label="Resource" placeholder="Judul resource" askUrl />
      </header>

      {resources.length === 0 ? (
        <EmptyState
          title="Belum ada resource."
          description="Tambahkan link bacaan, guideline, atau catatan referensi yang sering kamu buka."
        />
      ) : (
        <div className="grid gap-2.5">
          {resources.map((r) => {
            const host = hostOf(r.external_url);
            return (
              <Link
                key={r.id}
                href={`/resources/${r.id}`}
                className="card-interactive block p-4"
              >
                <div className="flex items-start justify-between gap-3 min-w-0">
                  <p className="font-medium text-[15px] text-ink min-w-0 truncate">
                    {r.title || "Tanpa judul"}
                  </p>
                  {host && (
                    <span className="badge-muted shrink-0 inline-flex items-center gap-1">
                      <LinkIcon className="h-3 w-3" /> {host}
                    </span>
                  )}
                </div>
                {r.content && (
                  <p className="mt-1.5 text-[13.5px] text-ink-soft line-clamp-3 leading-relaxed">
                    {previewText(r.content, 240)}
                  </p>
                )}
                <p className="mt-2.5 text-[11px] text-ink-faint tracking-wide">
                  {formatRelative(r.updated_at)}
                </p>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

function LinkIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"
         strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M10 13a5 5 0 0 0 7.07 0l3-3a5 5 0 0 0-7.07-7.07L11.17 5" />
      <path d="M14 11a5 5 0 0 0-7.07 0l-3 3A5 5 0 0 0 11 21.07l1.83-1.83" />
    </svg>
  );
}
