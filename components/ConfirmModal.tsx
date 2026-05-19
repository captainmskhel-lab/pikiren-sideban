"use client";

import { useEffect } from "react";

export default function ConfirmModal({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel = "Batal",
  destructive = false,
  onConfirm,
  onCancel
}: {
  open: boolean;
  title: string;
  description?: string;
  confirmLabel: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onCancel();
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center
                 bg-base/70 backdrop-blur-md px-4 pb-6 md:pb-0 animate-fadeIn"
      onClick={onCancel}
    >
      <div
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md card p-6 animate-scaleIn"
      >
        <h3 className="font-serif text-[19px] tracking-tight">{title}</h3>
        {description && (
          <p className="mt-2 text-[14px] leading-relaxed text-ink-soft">{description}</p>
        )}
        <div className="mt-6 flex flex-col-reverse md:flex-row md:justify-end gap-2">
          <button className="btn" onClick={onCancel}>{cancelLabel}</button>
          <button
            className={destructive ? "btn-danger" : "btn-primary"}
            onClick={onConfirm}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
