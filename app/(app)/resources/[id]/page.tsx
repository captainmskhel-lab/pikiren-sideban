import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { touchOpened } from "@/lib/actions";
import type { Item } from "@/lib/types";
import ResourceActions from "./ResourceActions";

export const metadata = { title: "Resource · Pikiren Sideban" };

function formatLong(iso: string | null | undefined) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric"
  });
}

function hostOf(url: string | null) {
  if (!url) return null;
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return null;
  }
}

export default async function ResourceDetailPage({ params }: { params: { id: string } }) {
  const supabase = createClient();
  const { data } = await supabase
    .from("items")
    .select("*")
    .eq("id", params.id)
    .eq("type", "resource")
    .single();
  if (!data) notFound();
  const item = data as Item;

  touchOpened(item.id).catch(() => {});

  const host = hostOf(item.external_url);

  return (
    <article className="space-y-7">
      <div className="flex items-center justify-between gap-3">
        <Link
          href="/resources"
          className="inline-flex items-center gap-1.5 text-[13px] text-ink-mute hover:text-ink-soft transition"
        >
          <span aria-hidden>←</span> Resources
        </Link>
        <span className="badge-accent">Resource</span>
      </div>

      <header className="space-y-2.5">
        <h1 className="font-serif text-[30px] md:text-[36px] leading-[1.12] tracking-tight">
          {item.title || "Tanpa judul"}
        </h1>
        {host && (
          <p className="inline-flex items-center gap-1.5 text-[12.5px] text-ink-mute">
            <LinkIcon className="h-3.5 w-3.5" /> {host}
          </p>
        )}
      </header>

      {item.content && (
        <section aria-label="Catatan" className="rounded-2xl border border-line-soft bg-elevated/50 p-5">
          <p className="label mb-2">Catatan</p>
          <p className="text-[15px] leading-relaxed text-ink-soft whitespace-pre-wrap break-words">
            {item.content}
          </p>
        </section>
      )}

      {item.external_url ? (
        <section className="rounded-2xl border border-accent/25 bg-accent-tint p-5">
          <p className="label text-accent/90 mb-2">Tautan</p>
          <p className="text-[13.5px] text-ink-soft break-all leading-relaxed">
            {item.external_url}
          </p>
          <div className="mt-4">
            <a
              href={item.external_url}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary"
            >
              <ExternalIcon className="h-4 w-4" />
              Buka Link Eksternal
            </a>
          </div>
          <p className="mt-3 text-[11.5px] text-ink-faint leading-relaxed">
            Pikiren Sideban tidak menyimpan file. Resource hidup di tempat aslinya (Google Drive, dll).
          </p>
        </section>
      ) : (
        <section className="rounded-2xl border border-dashed border-line bg-elevated/30 p-5">
          <p className="label mb-2">Tautan</p>
          <p className="text-[13.5px] text-ink-mute italic">Resource ini belum punya link eksternal.</p>
        </section>
      )}

      <section className="rounded-2xl border border-line-soft/70 bg-elevated/30 p-5">
        <p className="label mb-3">Catatan waktu</p>
        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-y-2 gap-x-6 text-[13.5px]">
          <div className="flex justify-between sm:block">
            <dt className="text-ink-mute">Dibuat</dt>
            <dd className="text-ink-soft sm:mt-0.5">{formatLong(item.created_at)}</dd>
          </div>
          <div className="flex justify-between sm:block">
            <dt className="text-ink-mute">Terakhir diperbarui</dt>
            <dd className="text-ink-soft sm:mt-0.5">{formatLong(item.updated_at)}</dd>
          </div>
        </dl>
      </section>

      <ResourceActions id={item.id} />
    </article>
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
function ExternalIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"
         strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M14 4h6v6" /><path d="M20 4 10 14" />
      <path d="M20 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h5" />
    </svg>
  );
}
