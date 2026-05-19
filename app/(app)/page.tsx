import Link from "next/link";
import StatsCards from "@/components/StatsCards";
import QuickCapture from "@/components/QuickCapture";
import ItemRow from "@/components/ItemRow";
import EmptyState from "@/components/EmptyState";
import { createClient } from "@/lib/supabase/server";
import type { Item } from "@/lib/types";

function hrefFor(item: Item) {
  if (item.type === "project") return `/projects/${item.id}`;
  if (item.type === "inbox") return "/inbox";
  if (item.type === "area") return "/areas";
  if (item.type === "resource") return `/resources/${item.id}`;
  return `/archives/${item.id}`;
}

export default async function HomePage() {
  const supabase = createClient();

  const [activeProjects, inboxCount, resourcesCount, archivesCount, recent] = await Promise.all([
    supabase.from("items").select("id", { count: "exact", head: true }).eq("type", "project").eq("status", "active"),
    supabase.from("items").select("id", { count: "exact", head: true }).eq("type", "inbox"),
    supabase.from("items").select("id", { count: "exact", head: true }).eq("type", "resource"),
    supabase.from("items").select("id", { count: "exact", head: true }).eq("type", "archive"),
    supabase
      .from("items")
      .select("*")
      .neq("type", "archive")
      .order("updated_at", { ascending: false })
      .limit(6)
  ]);

  const recentItems = (recent.data ?? []) as Item[];

  const hour = new Date().getHours();
  const greeting =
    hour < 11 ? "Selamat pagi" :
    hour < 15 ? "Selamat siang" :
    hour < 18 ? "Selamat sore" : "Selamat malam";

  return (
    <div className="space-y-10">
      <section className="space-y-1.5">
        <p className="text-[13px] text-ink-mute tracking-wide">{greeting},</p>
        <h2 className="font-serif text-[30px] md:text-[38px] leading-[1.08] tracking-tight">
          dr. miskhel
        </h2>
        <p className="text-[13.5px] text-ink-faint italic pt-1">
          Tenang dulu. Tulis dulu. Sisanya nanti.
        </p>
      </section>

      <StatsCards
        stats={{
          projects: activeProjects.count ?? 0,
          inbox: inboxCount.count ?? 0,
          resources: resourcesCount.count ?? 0,
          archives: archivesCount.count ?? 0
        }}
      />

      <section>
        <QuickCapture autoFocus={false} />
      </section>

      <section>
        <div className="flex items-center justify-between mb-3.5">
          <h3 className="section-title">Recently Active</h3>
          <Link href="/search" className="text-[12px] text-ink-mute hover:text-ink-soft transition">
            Lihat semua →
          </Link>
        </div>
        {recentItems.length === 0 ? (
          <EmptyState
            title="Masih kosong."
            description="Begitu kamu capture ide pertama, list ini akan terisi otomatis."
          />
        ) : (
          <div className="grid gap-2.5">
            {recentItems.map((it) => (
              <ItemRow key={it.id} item={it} href={hrefFor(it)} showType />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
