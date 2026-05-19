"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

export default function SearchInput({ initial }: { initial: string }) {
  const [q, setQ] = useState(initial);
  const router = useRouter();
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const params = new URLSearchParams();
      if (q.trim()) params.set("q", q.trim());
      router.replace(`/search${params.toString() ? "?" + params.toString() : ""}`);
    }, 250);
    return () => { if (timer.current) clearTimeout(timer.current); };
  }, [q, router]);

  return (
    <div className="relative">
      <SearchIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-mute" />
      <input
        autoFocus
        className="input !pl-10 text-[15.5px] md:text-[17px]"
        placeholder="Cari judul, isi, atau lanjut apa…"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        inputMode="search"
      />
    </div>
  );
}

function SearchIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"
         strokeLinecap="round" strokeLinejoin="round" {...props}>
      <circle cx="11" cy="11" r="6.5" /><path d="m20 20-3.6-3.6" />
    </svg>
  );
}
