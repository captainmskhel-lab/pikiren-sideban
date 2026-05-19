"use client";

import { useTransition } from "react";
import { signOut } from "@/lib/actions";

export default function SignOutButton() {
  const [pending, start] = useTransition();
  return (
    <button
      className="text-xs text-ink-mute hover:text-ink-soft"
      onClick={() => start(() => signOut())}
      disabled={pending}
    >
      {pending ? "Keluar…" : "Keluar"}
    </button>
  );
}
