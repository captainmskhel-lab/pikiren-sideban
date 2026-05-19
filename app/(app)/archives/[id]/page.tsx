import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { STATUS_LABELS, TYPE_LABELS, type Item } from "@/lib/types";
import ArchiveDetailActions from "./ArchiveDetailActions";

export const metadata = { title: "Arsip · Pikiren Sideban" };

function formatLong(iso: string | null | undefined) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric"
  });
}

export default async function ArchiveDetailPage({ params }: { params: { id: string } }) {
  const supabase = createClient();
  const { data } = await supabase
    .from("items")
    .select("*")
    .eq("id", params.id)
    .eq("type", "archive")
    .single();
  if (!data) notFound();
  const item = data as Item;

  const origin =
    item.previous_type && item.previous_type !== "archive"
      ? TYPE_LABELS[item.previous_type]
      : "Arsip";

  return (
    <article className="space-y-7">
      {/* Top crumb + diarsipkan badge */}
      <div className="flex items-center justify-between gap-3">
        <Link
          href="/archives"
          className="inline-flex items-center gap-1.5 text-[13px] text-ink-mute hover:text-ink-soft transition"
        >
          <span aria-hidden>←</span> Archives
        </Link>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-line-soft px-2.5 py-1
                         text-[10px] uppercase tracking-[0.18em] text-ink-mute bg-elevated/40">
          <span className="h-1.5 w-1.5 rounded-full bg-ink-mute" />
          Diarsipkan
        </span>
      </div>

      {/* Title block — muted serif, reflective */}
      <header className="space-y-2.5">
        <div className="flex items-center gap-2 text-ink-mute text-[12px]">
          <span className="badge-muted">{origin}</span>
          {item.status && <span className="badge-muted">Status akhir: {STATUS_LABELS[item.status]}</span>}
        </div>
        <h1 className="font-serif text-[30px] md:text-[36px] leading-[1.12] tracking-tight text-ink-soft">
          {item.title || "Tanpa judul"}
        </h1>
      </header>

      {/* Lanjut Apa? — preserved as a quiet quote-style block */}
      {item.next_action && (
        <section
          aria-label="Lanjut Apa?"
          className="rounded-2xl border border-line-soft bg-elevated/40 p-5"
        >
          <p className="label mb-2">Lanjut Apa? · Terakhir Sampai Mana?</p>
          <p className="text-[15px] leading-relaxed text-ink-soft whitespace-pre-wrap break-words">
            {item.next_action}
          </p>
        </section>
      )}

      {/* Description / content */}
      {item.content && (
        <section aria-label="Catatan" className="rounded-2xl border border-line-soft bg-elevated/40 p-5">
          <p className="label mb-2">Catatan</p>
          <p className="text-[15px] leading-relaxed text-ink-soft whitespace-pre-wrap break-words">
            {item.content}
          </p>
        </section>
      )}

      {/* External URL */}
      {item.external_url && (
        <section className="rounded-2xl border border-line-soft bg-elevated/40 p-5">
          <p className="label mb-2">Tautan</p>
          <a
            href={item.external_url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[14px] text-accent hover:underline break-all"
          >
            {item.external_url}
          </a>
        </section>
      )}

      {/* Metadata */}
      <section className="rounded-2xl border border-line-soft/70 bg-elevated/30 p-5">
        <p className="label mb-3">Catatan waktu</p>
        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-y-2 gap-x-6 text-[13.5px]">
          <div className="flex justify-between sm:block">
            <dt className="text-ink-mute">Dibuat</dt>
            <dd className="text-ink-soft sm:mt-0.5">{formatLong(item.created_at)}</dd>
          </div>
          <div className="flex justify-between sm:block">
            <dt className="text-ink-mute">Diarsipkan</dt>
            <dd className="text-ink-soft sm:mt-0.5">{formatLong(item.updated_at)}</dd>
          </div>
        </dl>
      </section>

      {/* Note */}
      <p className="text-[12px] text-ink-faint italic">
        Tampilan hanya-baca. Arsip dijaga tetap utuh — kembalikan dulu untuk mengeditnya.
      </p>

      {/* Actions */}
      <ArchiveDetailActions id={item.id} />
    </article>
  );
}
