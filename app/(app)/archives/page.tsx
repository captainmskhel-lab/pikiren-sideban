import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import EmptyState from "@/components/EmptyState";
import { formatRelative, previewText } from "@/lib/utils";
import { TYPE_LABELS, type Item } from "@/lib/types";

export const metadata = { title: "Archives · Pikiren Sideban" };

export default async function ArchivesPage() {
  const supabase = createClient();
  const { data } = await supabase
    .from("items")
    .select("*")
    .eq("type", "archive")
    .order("updated_at", { ascending: false });
  const archives = (data ?? []) as Item[];

  return (
    <div className="space-y-7">
      <header className="space-y-1.5">
        <p className="label">Memori · bukan tempat sampah</p>
        <h2 className="font-serif text-[28px] md:text-[34px] tracking-tight leading-[1.1]">Archives</h2>
        <p className="text-[14px] text-ink-soft max-w-prose">
          Hal-hal yang sudah selesai atau ditidurkan. Tetap tersimpan, tetap bisa dibuka untuk dibaca ulang.
        </p>
      </header>

      {archives.length === 0 ? (
        <EmptyState
          title="Arsip masih kosong."
          description="Hal yang sudah selesai bisa dipindah ke sini — tidak hilang, hanya menepi."
        />
      ) : (
        <ul className="grid gap-2.5">
          {archives.map((it) => (
            <li key={it.id}>
              <Link
                href={`/archives/${it.id}`}
                className="group block rounded-2xl border border-line-soft/70 bg-elevated/40 px-4 py-3.5
                           transition duration-200 ease-premium
                           hover:bg-elevated/70 hover:border-line
                           focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent/40"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="badge-muted">{prevTypeLabel(it.previous_type)}</span>
                      <p className="font-medium text-ink-soft truncate group-hover:text-ink transition">
                        {it.title || "Tanpa judul"}
                      </p>
                    </div>
                    {it.content && (
                      <p className="mt-1 text-[13.5px] text-ink-mute line-clamp-2">
                        {previewText(it.content)}
                      </p>
                    )}
                    <p className="mt-1.5 text-[11px] text-ink-faint tracking-wide">
                      Diarsipkan {formatRelative(it.updated_at)}
                    </p>
                  </div>
                  <ChevIcon className="h-4 w-4 mt-1 text-ink-faint group-hover:text-ink-soft transition" />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function prevTypeLabel(prev: Item["previous_type"]) {
  if (!prev || prev === "archive") return "Arsip";
  return TYPE_LABELS[prev];
}

function ChevIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"
         strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="m9 6 6 6-6 6" />
    </svg>
  );
}
