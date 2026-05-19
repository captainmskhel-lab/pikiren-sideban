"use client";

import { useState, useTransition } from "react";
import type { Item } from "@/lib/types";
import { formatRelative } from "@/lib/utils";
import {
  archiveItem,
  clearInboxNonKept,
  deleteItem,
  moveItem,
  toggleKeep
} from "@/lib/actions";
import ConfirmModal from "@/components/ConfirmModal";

type MoveTarget = "project" | "area" | "resource";

export default function InboxList({ items }: { items: Item[] }) {
  const [pending, start] = useTransition();
  const [confirmClear, setConfirmClear] = useState(false);
  const [moveModal, setMoveModal] = useState<{ id: string; target: MoveTarget } | null>(null);
  const [urlInput, setUrlInput] = useState("");

  const nonKept = items.filter((i) => !i.is_kept).length;

  return (
    <>
      <div className="flex items-center justify-between">
        <p className="text-[12.5px] text-ink-mute">
          {items.length} item · {items.filter((i) => i.is_kept).length} ditandai <span className="text-accent">Keep</span>
        </p>
        <button
          className="btn-ghost text-[12.5px]"
          onClick={() => setConfirmClear(true)}
          disabled={nonKept === 0}
        >
          Bersihkan Inbox
        </button>
      </div>

      <ul className="grid gap-2.5">
        {items.map((item) => (
          <li key={item.id} className="card p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                {item.is_kept && (
                  <span className="badge-accent mb-2">Kept</span>
                )}
                <p className="text-[15px] leading-relaxed whitespace-pre-wrap break-words text-ink">
                  {item.content || item.title}
                </p>
                <p className="mt-2.5 text-[11px] text-ink-faint tracking-wide">
                  {formatRelative(item.created_at)}
                </p>
              </div>
            </div>
            <div className="mt-3.5 flex flex-wrap gap-1.5">
              <button
                className="btn"
                disabled={pending}
                onClick={() => start(() => toggleKeep(item.id, !item.is_kept))}
              >
                {item.is_kept ? "Lepas Keep" : "Keep"}
              </button>
              <button
                className="btn"
                disabled={pending}
                onClick={() => setMoveModal({ id: item.id, target: "project" })}
              >
                Pindah ke Project
              </button>
              <button
                className="btn"
                disabled={pending}
                onClick={() => start(() => moveItem(item.id, "area"))}
              >
                Pindah ke Area
              </button>
              <button
                className="btn"
                disabled={pending}
                onClick={() => {
                  setUrlInput("");
                  setMoveModal({ id: item.id, target: "resource" });
                }}
              >
                Pindah ke Resource
              </button>
              <button
                className="btn"
                disabled={pending}
                onClick={() => start(() => archiveItem(item.id))}
              >
                Arsipkan
              </button>
              <button
                className="btn-danger"
                disabled={pending}
                onClick={() => start(() => deleteItem(item.id))}
              >
                Hapus
              </button>
            </div>
          </li>
        ))}
      </ul>

      <ConfirmModal
        open={confirmClear}
        title="Bersihkan Inbox?"
        description="Yakin ingin membersihkan inbox? Cek sekali lagi, mungkin ada ide yang masih berguna. Item yang ditandai Keep akan tetap aman."
        confirmLabel="Hapus Item yang Tidak Di-Keep"
        cancelLabel="Review Lagi"
        destructive
        onCancel={() => setConfirmClear(false)}
        onConfirm={() => {
          setConfirmClear(false);
          start(() => clearInboxNonKept());
        }}
      />

      <ConfirmModal
        open={moveModal?.target === "project"}
        title="Pindah ke Project"
        description="Item ini akan jadi project aktif. Detailnya bisa kamu lengkapi nanti."
        confirmLabel="Buat Project Aktif"
        onCancel={() => setMoveModal(null)}
        onConfirm={() => {
          const id = moveModal!.id;
          setMoveModal(null);
          start(() => moveItem(id, "project", { status: "active" }));
        }}
      />

      {moveModal?.target === "resource" && (
        <div
          className="fixed inset-0 z-50 flex items-end md:items-center justify-center
                     bg-base/70 backdrop-blur-md px-4 pb-6 md:pb-0 animate-fadeIn"
          onClick={() => setMoveModal(null)}
        >
          <div
            className="w-full max-w-md card p-6 animate-scaleIn"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-serif text-[19px] tracking-tight">Pindah ke Resource</h3>
            <p className="mt-1 text-[13.5px] text-ink-soft">
              Tambah link eksternal (Google Drive, dll) jika ada.
            </p>
            <label className="block mt-4">
              <span className="label">External URL (opsional)</span>
              <input
                className="input mt-1.5"
                placeholder="https://drive.google.com/..."
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
              />
            </label>
            <div className="mt-5 flex flex-col-reverse md:flex-row md:justify-end gap-2">
              <button className="btn" onClick={() => setMoveModal(null)}>Batal</button>
              <button
                className="btn-primary"
                onClick={() => {
                  const id = moveModal.id;
                  const url = urlInput.trim() || undefined;
                  setMoveModal(null);
                  start(() => moveItem(id, "resource", { external_url: url }));
                }}
              >
                Simpan sebagai Resource
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
