import { createClient } from "@/lib/supabase/server";
import EmptyState from "@/components/EmptyState";
import { formatRelative, previewText } from "@/lib/utils";
import type { Item } from "@/lib/types";
import NewItemButton from "@/components/NewItemButton";

export const metadata = { title: "Areas · Pikiren Sideban" };

export default async function AreasPage() {
  const supabase = createClient();
  const { data } = await supabase
    .from("items")
    .select("*")
    .eq("type", "area")
    .order("updated_at", { ascending: false });
  const areas = (data ?? []) as Item[];

  return (
    <div className="space-y-7">
      <header className="flex items-end justify-between gap-3">
        <div className="space-y-1.5">
          <p className="label">Jangka panjang · tanpa deadline</p>
          <h2 className="font-serif text-[28px] md:text-[34px] tracking-tight leading-[1.1]">
            Areas
          </h2>
        </div>
        <NewItemButton type="area" label="Area" placeholder="Misal: Kesehatan, Rohani, Keuangan" />
      </header>

      {areas.length === 0 ? (
        <EmptyState
          title="Belum ada area."
          description="Tambahkan beberapa wilayah hidup yang ingin kamu jaga pelan-pelan."
        />
      ) : (
        <div className="grid gap-2.5">
          {areas.map((a) => (
            <div key={a.id} className="card p-4">
              <p className="font-medium text-[15px] text-ink">{a.title || "Tanpa judul"}</p>
              {a.content && (
                <p className="mt-1.5 text-[13.5px] text-ink-soft line-clamp-3 leading-relaxed">
                  {previewText(a.content, 220)}
                </p>
              )}
              <p className="mt-2.5 text-[11px] text-ink-faint tracking-wide">
                {formatRelative(a.updated_at)}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
