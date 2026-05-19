"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { captureInbox } from "@/lib/actions";

const QUEUE_KEY = "ps.captureQueue";

type QueueItem = { content: string; queuedAt: number };

export default function OfflineSync() {
  const router = useRouter();

  useEffect(() => {
    async function flush() {
      try {
        const raw = localStorage.getItem(QUEUE_KEY);
        if (!raw) return;
        const list: QueueItem[] = JSON.parse(raw);
        if (!list.length) return;
        const remaining: QueueItem[] = [];
        for (const item of list) {
          const res = await captureInbox(item.content);
          if (!res.ok) remaining.push(item);
        }
        if (remaining.length) localStorage.setItem(QUEUE_KEY, JSON.stringify(remaining));
        else localStorage.removeItem(QUEUE_KEY);
        if (remaining.length !== list.length) router.refresh();
      } catch {}
    }

    if (typeof navigator !== "undefined" && navigator.onLine) flush();
    window.addEventListener("online", flush);
    return () => window.removeEventListener("online", flush);
  }, [router]);

  return null;
}
