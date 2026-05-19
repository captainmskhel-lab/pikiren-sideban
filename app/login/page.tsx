import LoginForm from "./LoginForm";

export const metadata = { title: "Masuk · Pikiren Sideban" };

export default function LoginPage({
  searchParams
}: {
  searchParams?: { missing_env?: string; auth_error?: string };
}) {
  const missingEnv = searchParams?.missing_env === "1";
  const authError = searchParams?.auth_error === "1";

  return (
    <main className="relative min-h-dvh flex items-center justify-center px-6 py-12 overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0
                   bg-[radial-gradient(700px_400px_at_50%_-10%,rgba(124,196,209,0.10),transparent_60%)]"
      />
      <div className="relative w-full max-w-sm">
        <div className="mb-9 text-center space-y-1.5">
          <div className="mx-auto h-12 w-12 grid place-items-center rounded-2xl bg-elevated-2 ring-1 ring-line/70 font-serif text-[18px] text-accent">
            PS
          </div>
          <h1 className="font-serif text-[26px] tracking-tight pt-3">Pikiren Sideban</h1>
          <p className="text-[12px] text-ink-mute tracking-wide">by dr. miskhel</p>
        </div>

        {missingEnv && (
          <div className="card p-4 mb-4 border-amber-soft/40 bg-amber-soft/[0.06]">
            <p className="text-[13px] text-amber-soft font-medium">Konfigurasi belum lengkap.</p>
            <p className="mt-1 text-[12.5px] text-ink-soft leading-relaxed">
              <code className="text-ink">.env.local</code> belum berisi{" "}
              <code className="text-ink">NEXT_PUBLIC_SUPABASE_URL</code> dan{" "}
              <code className="text-ink">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>. Salin dari{" "}
              <code className="text-ink">.env.local.example</code>, lalu restart{" "}
              <code className="text-ink">npm run dev</code>.
            </p>
          </div>
        )}

        {authError && (
          <div className="card p-4 mb-4 border-rose-soft/40 bg-rose-soft/[0.06]">
            <p className="text-[13px] text-rose-soft font-medium">Sesi terputus.</p>
            <p className="mt-1 text-[12.5px] text-ink-soft">
              Cek koneksi atau konfigurasi Supabase, lalu masuk ulang.
            </p>
          </div>
        )}

        <div className="card p-6 animate-scaleIn">
          <h2 className="font-serif text-[18px] tracking-tight">Masuk</h2>
          <p className="mt-1 text-[13.5px] text-ink-soft">
            Kirim magic link ke email. Tidak perlu password.
          </p>
          <div className="mt-5">
            <LoginForm />
          </div>
        </div>
        <p className="mt-7 text-center text-[11px] text-ink-faint tracking-wide">
          Ruang berpikir pribadi. Tenang. Lambat. Sengaja.
        </p>
      </div>
    </main>
  );
}
