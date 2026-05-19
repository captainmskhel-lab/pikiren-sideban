"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { archiveItem, deleteItem } from "@/lib/actions";
import ConfirmModal from "@/components/ConfirmModal";

export default function ResourceActions({ id }: { id: string }) {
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
            await archiveItem(id);
            router.push("/archives");
          })
        }
      >
        <ArchiveIcon className="h-4 w-4" />
        Arsipkan
      </button>
      <button
        className="btn-danger"
        disabled={pending}
        onClick={() => setConfirmDelete(true)}
      >
        <TrashIcon className="h-4 w-4" />
        Hapus
      </button>

      <ConfirmModal
        open={confirmDelete}
        title="Hapus resource ini?"
        description="Resource ini akan dihapus dari Pikiren Sideban. File asli di Google Drive (atau tujuan lain) tidak terpengaruh."
        confirmLabel="Hapus"
        cancelLabel="Batal"
        destructive
        onCancel={() => setConfirmDelete(false)}
        onConfirm={() => {
          setConfirmDelete(false);
          start(async () => {
            await deleteItem(id);
            router.push("/resources");
          });
        }}
      />
    </div>
  );
}

function ArchiveIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"
         strokeLinecap="round" strokeLinejoin="round" {...props}>
      <rect x="3.5" y="4.5" width="17" height="4" rx="1.4" />
      <path d="M5 8.5v10a1.5 1.5 0 0 0 1.5 1.5h11a1.5 1.5 0 0 0 1.5-1.5v-10" />
      <path d="M10 12.5h4" />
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
