"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { archiveItem, deleteItem, updateItem } from "@/lib/actions";
import { STATUS_LABELS, type Item, type ProjectStatus } from "@/lib/types";
import ConfirmModal from "@/components/ConfirmModal";

export default function ProjectEditor({ project }: { project: Item }) {
  const [title, setTitle] = useState(project.title);
  const [description, setDescription] = useState(project.content);
  const [nextAction, setNextAction] = useState(project.next_action ?? "");
  const [status, setStatus] = useState<ProjectStatus>((project.status ?? "active") as ProjectStatus);
  const [saved, setSaved] = useState<"idle" | "saving" | "saved">("idle");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [, start] = useTransition();
  const router = useRouter();
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const naRef = useRef<HTMLTextAreaElement>(null);
  const descRef = useRef<HTMLTextAreaElement>(null);

  // Autosave debounced
  useEffect(() => {
    if (timer.current) clearTimeout(timer.current);
    setSaved("saving");
    timer.current = setTimeout(async () => {
      await updateItem(project.id, {
        title: title.trim() || "Tanpa judul",
        content: description,
        next_action: nextAction,
        status
      });
      setSaved("saved");
    }, 700);
    return () => { if (timer.current) clearTimeout(timer.current); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [title, description, nextAction, status]);

  // Auto-grow textareas
  function autosize(el: HTMLTextAreaElement | null) {
    if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 600) + "px";
  }
  useEffect(() => autosize(naRef.current), [nextAction]);
  useEffect(() => autosize(descRef.current), [description]);

  return (
    <>
      <div className="card p-5 md:p-6 space-y-6">
        <div className="flex items-center justify-between gap-3">
          <input
            className="bg-transparent outline-none font-serif text-[24px] md:text-[28px]
                       tracking-tight leading-tight w-full placeholder:text-ink-faint"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Judul project"
          />
          <SaveIndicator state={saved} />
        </div>

        <div className="flex items-center gap-3">
          <span className="label">Status</span>
          <select
            className="input !w-auto !py-1.5 !text-[13px]"
            value={status}
            onChange={(e) => setStatus(e.target.value as ProjectStatus)}
          >
            {(Object.keys(STATUS_LABELS) as ProjectStatus[]).map((s) => (
              <option key={s} value={s}>{STATUS_LABELS[s]}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="label">Lanjut Apa? · Terakhir Sampai Mana?</label>
          <textarea
            ref={naRef}
            className="input mt-2 leading-relaxed resize-none min-h-[88px]"
            placeholder="Contoh: Sudah baca patofisiologi DM. Besok lanjut insulin dan komplikasi akut."
            value={nextAction}
            onChange={(e) => setNextAction(e.target.value)}
          />
        </div>

        <div>
          <label className="label">Deskripsi / Catatan</label>
          <textarea
            ref={descRef}
            className="input mt-2 leading-relaxed resize-none min-h-[160px]"
            placeholder="Catatan bebas tentang project ini."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          className="btn"
          onClick={() => start(async () => { await archiveItem(project.id); router.push("/archives"); })}
        >
          Arsipkan
        </button>
        <button className="btn-danger" onClick={() => setConfirmDelete(true)}>
          Hapus Project
        </button>
      </div>

      <ConfirmModal
        open={confirmDelete}
        title="Hapus project ini?"
        description="Tindakan ini permanen. Pertimbangkan untuk arsipkan saja kalau masih mungkin berguna."
        confirmLabel="Hapus"
        destructive
        onCancel={() => setConfirmDelete(false)}
        onConfirm={() => {
          setConfirmDelete(false);
          start(async () => { await deleteItem(project.id); router.push("/projects"); });
        }}
      />
    </>
  );
}

function SaveIndicator({ state }: { state: "idle" | "saving" | "saved" }) {
  return (
    <span className="text-[10.5px] tracking-wide uppercase shrink-0 flex items-center gap-1.5">
      <span
        className={
          state === "saving"
            ? "h-1.5 w-1.5 rounded-full bg-amber-soft animate-pulse"
            : state === "saved"
              ? "h-1.5 w-1.5 rounded-full bg-accent"
              : "h-1.5 w-1.5 rounded-full bg-ink-faint"
        }
      />
      <span className="text-ink-mute">
        {state === "saving" ? "Menyimpan" : state === "saved" ? "Tersimpan" : ""}
      </span>
    </span>
  );
}
