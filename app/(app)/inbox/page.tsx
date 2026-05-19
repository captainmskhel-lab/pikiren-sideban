import QuickCapture from "@/components/QuickCapture";
import InboxList from "./InboxList";
import EmptyState from "@/components/EmptyState";
import { createClient } from "@/lib/supabase/server";
import type { Item } from "@/lib/types";

export const metadata = { title: "Inbox · Pikiren Sideban" };

export default async function InboxPage() {
  const supabase = createClient();
  const { data } = await supabase
    .from("items")
    .select("*")
    .eq("type", "inbox")
    .order("is_kept", { ascending: false })
    .order("created_at", { ascending: false });
  const items = (data ?? []) as Item[];

  return (
    <div className="space-y-8">
      <header className="space-y-1.5">
        <p className="label">Tempat sementara</p>
        <h2 className="font-serif text-[28px] md:text-[34px] tracking-tight leading-[1.1]">
          Inbox
        </h2>
        <p className="text-[14px] text-ink-soft max-w-prose">
          Capture cepat. Pikirkan nanti. Tidak semua ide harus diolah hari ini.
        </p>
      </header>

      <QuickCapture />

      {items.length === 0 ? (
        <EmptyState
          title="Belum ada capture hari ini."
          description="Kalau ada ide kecil, masukin aja dulu."
        />
      ) : (
        <InboxList items={items} />
      )}
    </div>
  );
}
