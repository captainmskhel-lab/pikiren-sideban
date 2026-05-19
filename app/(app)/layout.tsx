import { redirect } from "next/navigation";
import {
  Sidebar,
  MobileTopBar,
  MobileDrawer,
  NavProvider
} from "@/components/Nav";
import SignOutButton from "@/components/SignOutButton";
import OfflineSync from "@/components/OfflineSync";
import { createClient } from "@/lib/supabase/server";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  // Belt + suspenders: even if middleware doesn't run, this gate keeps
  // protected routes from rendering for unauthenticated users.
  const supabase = createClient();
  let user = null;
  try {
    const result = await supabase.auth.getUser();
    user = result.data.user;
  } catch {
    // Treat any auth error as unauthenticated.
  }
  if (!user) {
    redirect("/login");
  }

  return (
    <NavProvider>
      <div className="min-h-dvh md:flex">
        <Sidebar />
        <MobileDrawer />
        <main className="flex-1 min-w-0 flex flex-col">
          <MobileTopBar />
          <div className="mx-auto w-full max-w-3xl px-5 md:px-10 py-7 md:py-12 flex-1">
            {children}
          </div>
          <footer className="mx-auto w-full max-w-3xl px-5 md:px-10 pb-[max(env(safe-area-inset-bottom),20px)] pt-6">
            <div className="divider mb-5" />
            <div className="flex items-center justify-between text-[11px] text-ink-mute tracking-wide">
              <span className="truncate">{user.email}</span>
              <SignOutButton />
            </div>
          </footer>
        </main>
        <OfflineSync />
      </div>
    </NavProvider>
  );
}
