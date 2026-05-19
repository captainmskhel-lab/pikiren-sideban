"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { deleteItem, unarchiveItem } from "@/lib/actions";
import ConfirmModal from "@/components/ConfirmModal";

export default function ArchiveDetailActions({ id }: { id: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [confirmDelete, setConfirmDelete] = useState(false);

  return (
    <div className="flex flex-wrap items-center gap-2 pt-1">
      <button
        className="btn"
        disabled={pending}
        onClick={() =>
          start(async () => {
            await unarchiveItem(id);
            router.push("/archives");
          })
        }
      >
        <RestoreIcon className="h-4 w-4" />
        Kembalikan
      </button>
      <button
        className="btn-danger"
        disabled={pending}
        onClick={() => setConfirmDelete(true)}
      >
        <TrashIcon className="h-4 w-4" />
        Hapus permanen
      </button>

      <ConfirmModal
        open={confirmDelete}
        title="Hapus permanen?"
        description="Item arsip ini akan dihapus selamanya. Tidak ada cara untuk mengembalikannya."
        confirmLabel="Hapus permanen"
        cancelLabel="Batal"
        destructive
        onCancel={() => setConfirmDelete(false)}
        onConfirm={() => {
          setConfirmDelete(false);
          start(async () => {
            await deleteItem(id);
            router.push("/archives");
          });
        }}
      />
    </div>
  );
}

function RestoreIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"
         strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M3 12a9 9 0 1 0 3-6.7" /><path d="M3 4v5h5" />
    </svg>
  );
}
function TrashIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"
         strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M4 7h16" /><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" />
      <path d="M6 7v12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V7" />
    </svg>
  );
}
