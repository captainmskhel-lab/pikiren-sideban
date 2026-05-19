import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { TYPE_LABELS, type Item } from "@/lib/types";
import { formatRelative, previewText } from "@/lib/utils";
import SearchInput from "./SearchInput";

export const metadata = { title: "Search · Pikiren Sideban" };

function hrefFor(item: Item) {
  if (item.type === "project") return `/projects/${item.id}`;
  if (item.type === "inbox") return "/inbox";
  if (item.type === "area") return "/areas";
  if (item.type === "resource") return `/resources/${item.id}`;
  return `/archives/${item.id}`;
}

function escapeLike(s: string) {
  return s.replace(/[\\%_]/g, (m) => "\\" + m);
}

export default async function SearchPage({
  searchParams
}: {
  searchParams: { q?: string };
}) {
  const q = (searchParams.q ?? "").trim();
  const supabase = createClient();

  let results: Item[] = [];
  if (q) {
    const like = `%${escapeLike(q)}%`;
    const { data } = await supabase
      .from("items")
      .select("*")
      .or(`title.ilike.${like},content.ilike.${like},next_action.ilike.${like}`)
      .order("updated_at", { ascending: false })
      .limit(50);
    results = (data ?? []) as Item[];
  }

  return (
    <div className="space-y-7">
      <header className="space-y-1.5">
        <p className="label">Pencarian global</p>
        <h2 className="font-serif text-[28px] md:text-[34px] tracking-tight leading-[1.1]">
          Search
        </h2>
        <p className="text-[14px] text-ink-soft">
          Cari di semua: Inbox, Project, Area, Resource, Arsip.
        </p>
      </header>

      <SearchInput initial={q} />

      {q === "" ? (
        <p className="text-[13.5px] text-ink-mute italic">Mulai ketik untuk mencari.</p>
      ) : results.length === 0 ? (
        <p className="text-[13.5px] text-ink-mute italic">Tidak ada hasil untuk &ldquo;{q}&rdquo;.</p>
      ) : (
        <div className="grid gap-2.5">
          {results.map((it) => (
            <Link key={it.id} href={hrefFor(it)} className="card-interactive block p-4">
              <div className="flex items-center gap-2 min-w-0">
                <span className={it.type === "archive" ? "badge-muted shrink-0" : "badge-accent shrink-0"}>
                  {TYPE_LABELS[it.type]}
                </span>
                <p className="font-medium text-[14.5px] text-ink truncate">
                  {it.title || "Tanpa judul"}
                </p>
              </div>
              {(it.content || it.next_action) && (
                <p className="mt-1.5 text-[13.5px] text-ink-soft line-clamp-2 leading-relaxed">
                  {previewText(it.next_action || it.content)}
                </p>
              )}
              <p className="mt-2 text-[11px] text-ink-faint tracking-wide">
                {formatRelative(it.updated_at)}
              </p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
