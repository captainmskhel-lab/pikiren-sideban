"use client";

import { useState, useTransition } from "react";
import { sendMagicLink } from "@/lib/actions";

export default function LoginForm() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sent" | "error">("idle");
  const [message, setMessage] = useState("");
  const [pending, start] = useTransition();

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const res = await sendMagicLink(email);
          if (res.ok) {
            setStatus("sent");
            setMessage("Magic link terkirim. Cek inbox email kamu.");
          } else {
            setStatus("error");
            setMessage(res.error ?? "Gagal mengirim link.");
          }
        });
      }}
      className="space-y-3"
    >
      <label className="block">
        <span className="label">Email</span>
        <input
          type="email"
          required
          autoFocus
          inputMode="email"
          placeholder="kamu@email.com"
          className="input mt-1"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </label>
      <button type="submit" disabled={pending} className="btn-primary w-full">
        {pending ? "Mengirim…" : "Kirim Magic Link"}
      </button>
      {status !== "idle" && (
        <p className={`text-sm ${status === "sent" ? "text-accent" : "text-red-600"}`}>
          {message}
        </p>
      )}
    </form>
  );
}
