"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createItem } from "@/lib/actions";

export default function NewProjectButton() {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [pending, start] = useTransition();
  const router = useRouter();

  function submit() {
    if (!title.trim()) return;
    start(async () => {
      const id = await createItem({ type: "project", title, status: "active" });
      setOpen(false);
      setTitle("");
      router.push(`/projects/${id}`);
    });
  }

  return (
    <>
      <button className="btn-primary" onClick={() => setOpen(true)}>
        <PlusIcon className="h-3.5 w-3.5" /> Project
      </button>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end md:items-center justify-center
                     bg-base/70 backdrop-blur-md px-4 pb-6 md:pb-0 animate-fadeIn"
          onClick={() => setOpen(false)}
        >
          <div className="w-full max-w-md card p-6 animate-scaleIn" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-serif text-[19px] tracking-tight">Project Baru</h3>
            <p className="mt-1 text-[13.5px] text-ink-soft">
              Beri judul singkat. Detail bisa dilengkapi nanti.
            </p>
            <input
              autoFocus
              className="input mt-4"
              placeholder="Judul project"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") submit(); }}
            />
            <div className="mt-5 flex flex-col-reverse md:flex-row md:justify-end gap-2">
              <button className="btn" onClick={() => setOpen(false)}>Batal</button>
              <button className="btn-primary" disabled={pending || !title.trim()} onClick={submit}>
                {pending ? "Membuat…" : "Buat"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function PlusIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
         strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M12 5v14" /><path d="M5 12h14" />
    </svg>
  );
}
