"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { captureInbox } from "@/lib/actions";
import { cn } from "@/lib/utils";

const DRAFT_KEY = "ps.draft";
const QUEUE_KEY = "ps.captureQueue";

type QueueItem = { content: string; queuedAt: number };

export function enqueueCapture(content: string) {
  try {
    const raw = localStorage.getItem(QUEUE_KEY);
    const list: QueueItem[] = raw ? JSON.parse(raw) : [];
    list.push({ content, queuedAt: Date.now() });
    localStorage.setItem(QUEUE_KEY, JSON.stringify(list));
  } catch {}
}

export default function QuickCapture({
  autoFocus = true,
  placeholder = "Tulis apa pun yang muncul di kepala…"
}: { autoFocus?: boolean; placeholder?: string }) {
  const [value, setValue] = useState("");
  const [pending, start] = useTransition();
  const [hint, setHint] = useState<string | null>(null);
  const [hintTone, setHintTone] = useState<"info" | "ok" | "warn">("ok");
  const [focused, setFocused] = useState(false);
  const ref = useRef<HTMLTextAreaElement>(null);

  // Hydrate draft
  useEffect(() => {
    try {
      const draft = localStorage.getItem(DRAFT_KEY);
      if (draft) setValue(draft);
    } catch {}
  }, []);

  // Persist draft (autosave)
  useEffect(() => {
    try {
      if (value) localStorage.setItem(DRAFT_KEY, value);
      else localStorage.removeItem(DRAFT_KEY);
    } catch {}
  }, [value]);

  // Auto-grow textarea
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 280) + "px";
  }, [value]);

  function submit() {
    const text = value.trim();
    if (!text) return;
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      enqueueCapture(text);
      setValue("");
      setHint("Offline — disimpan lokal, akan sync saat online.");
      setHintTone("warn");
      setTimeout(() => setHint(null), 2600);
      return;
    }
    start(async () => {
      const res = await captureInbox(text);
      if (res.ok) {
        setValue("");
        try { localStorage.removeItem(DRAFT_KEY); } catch {}
        setHint("Tersimpan ke Inbox.");
        setHintTone("ok");
        setTimeout(() => setHint(null), 1600);
        ref.current?.focus();
      } else {
        setHint(res.error ?? "Gagal menyimpan.");
        setHintTone("warn");
      }
    });
  }

  return (
    <div
      className={cn(
        "relative rounded-2xl border bg-elevated/70 backdrop-blur-sm",
        "transition duration-200 ease-premium",
        focused
          ? "border-accent/40 shadow-glow"
          : "border-line-soft shadow-card hover:border-line"
      )}
    >
      {/* Soft top hairline glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-accent/30 to-transparent opacity-60"
      />

      <div className="px-4 pt-3.5 pb-2 flex items-center justify-between">
        <div className="flex items-center gap-2 text-ink-soft">
          <PenIcon className="h-3.5 w-3.5 text-accent/80" />
          <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-ink-mute">
            Quick Capture
          </span>
        </div>
        <span className="text-[10.5px] text-ink-faint tracking-wide hidden sm:inline">
          ⌘/Ctrl + Enter
        </span>
      </div>

      <textarea
        ref={ref}
        autoFocus={autoFocus}
        rows={2}
        className="textarea-bare px-4 pb-3 text-[15.5px] leading-relaxed min-h-[72px] max-h-[280px]"
        placeholder={placeholder}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onKeyDown={(e) => {
          if ((e.metaKey || e.ctrlKey) && e.key === "Enter") submit();
        }}
      />

      <div className="flex items-center justify-between gap-2 px-3 pb-3 pt-1.5">
        <p className="text-[11px] text-ink-faint pl-1 truncate">
          {hint ? (
            <span
              className={cn(
                hintTone === "ok" && "text-accent",
                hintTone === "warn" && "text-amber-soft"
              )}
            >
              {hint}
            </span>
          ) : (
            <span className="hidden sm:inline">Bisa pakai dictation di HP — app tidak merekam audio.</span>
          )}
        </p>
        <button
          className="btn-primary"
          onClick={submit}
          disabled={pending || !value.trim()}
        >
          {pending ? "Menyimpan…" : "Simpan"}
        </button>
      </div>
    </div>
  );
}

function PenIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"
         strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M12 20h9" /><path d="M16.5 3.5a2.121 2.121 0 1 1 3 3L7 19l-4 1 1-4z" />
    </svg>
  );
}
