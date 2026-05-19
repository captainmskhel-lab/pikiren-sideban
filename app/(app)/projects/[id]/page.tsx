import { notFound } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { touchOpened } from "@/lib/actions";
import ProjectEditor from "./ProjectEditor";
import type { Item } from "@/lib/types";

export default async function ProjectDetailPage({ params }: { params: { id: string } }) {
  const supabase = createClient();
  const { data } = await supabase
    .from("items")
    .select("*")
    .eq("id", params.id)
    .eq("type", "project")
    .single();
  if (!data) notFound();
  const project = data as Item;

  touchOpened(project.id).catch(() => {});

  return (
    <div className="space-y-6">
      <Link
        href="/projects"
        className="inline-flex items-center gap-1.5 text-[13px] text-ink-mute hover:text-ink-soft transition"
      >
        <span aria-hidden>←</span> Projects
      </Link>
      <ProjectEditor project={project} />
    </div>
  );
}
