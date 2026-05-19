"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createItem } from "@/lib/actions";
import type { ItemType } from "@/lib/types";

export default function NewItemButton({
  type,
  label,
  placeholder,
  askUrl = false
}: {
  type: ItemType;
  label: string;
  placeholder?: string;
  askUrl?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [url, setUrl] = useState("");
  const [pending, start] = useTransition();
  const router = useRouter();

  function reset() { setTitle(""); setContent(""); setUrl(""); }

  return (
    <>
      <button className="btn-primary" onClick={() => setOpen(true)}>
        <PlusIcon className="h-3.5 w-3.5" /> {label}
      </button>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end md:items-center justify-center
                     bg-base/70 backdrop-blur-md px-4 pb-6 md:pb-0 animate-fadeIn"
          onClick={() => setOpen(false)}
        >
          <div className="w-full max-w-md card p-6 animate-scaleIn" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-serif text-[19px] tracking-tight">{label} Baru</h3>
            <div className="mt-4 space-y-3">
              <input
                autoFocus
                className="input"
                placeholder={placeholder ?? "Judul"}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
              <textarea
                className="input min-h-[88px] leading-relaxed"
                placeholder="Catatan singkat (opsional)"
                value={content}
                onChange={(e) => setContent(e.target.value)}
              />
              {askUrl && (
                <input
                  className="input"
                  placeholder="External URL (Google Drive, dll)"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                />
              )}
            </div>
            <div className="mt-5 flex flex-col-reverse md:flex-row md:justify-end gap-2">
              <button className="btn" onClick={() => { setOpen(false); reset(); }}>Batal</button>
              <button
                className="btn-primary"
                disabled={pending || !title.trim()}
                onClick={() => {
                  start(async () => {
                    await createItem({
                      type,
                      title,
                      content,
                      external_url: askUrl ? url || undefined : undefined
                    });
                    setOpen(false);
                    reset();
                    router.refresh();
                  });
                }}
              >
                {pending ? "Menyimpan…" : "Simpan"}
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
