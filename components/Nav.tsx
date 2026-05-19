"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState
} from "react";
import { cn } from "@/lib/utils";

/* ---------------- Nav model ---------------- */

const NAV = [
  { href: "/", label: "Home", icon: HomeIcon },
  { href: "/inbox", label: "Inbox", icon: InboxIcon },
  { href: "/projects", label: "Projects", icon: ProjectIcon },
  { href: "/areas", label: "Areas", icon: AreaIcon },
  { href: "/resources", label: "Resources", icon: ResourceIcon },
  { href: "/archives", label: "Archives", icon: ArchiveIcon },
  { href: "/search", label: "Search", icon: SearchIcon }
] as const;

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(href + "/");
}

/* ---------------- Context ---------------- */

type NavCtx = {
  collapsed: boolean;       // desktop icon-only mode
  toggleCollapsed: () => void;
  mobileOpen: boolean;
  openMobile: () => void;
  closeMobile: () => void;
};

const NavContext = createContext<NavCtx | null>(null);

const COLLAPSE_KEY = "ps.sidebar.collapsed";

export function NavProvider({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  // Hydrate collapsed from storage
  useEffect(() => {
    try {
      const raw = localStorage.getItem(COLLAPSE_KEY);
      if (raw === "1") setCollapsed(true);
    } catch {}
  }, []);

  const toggleCollapsed = useCallback(() => {
    setCollapsed((c) => {
      const next = !c;
      try { localStorage.setItem(COLLAPSE_KEY, next ? "1" : "0"); } catch {}
      return next;
    });
  }, []);

  const openMobile = useCallback(() => setMobileOpen(true), []);
  const closeMobile = useCallback(() => setMobileOpen(false), []);

  // Close drawer on route change
  useEffect(() => { setMobileOpen(false); }, [pathname]);

  // Lock body scroll while drawer open
  useEffect(() => {
    if (mobileOpen) {
      const prev = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => { document.body.style.overflow = prev; };
    }
  }, [mobileOpen]);

  const value = useMemo(
    () => ({ collapsed, toggleCollapsed, mobileOpen, openMobile, closeMobile }),
    [collapsed, toggleCollapsed, mobileOpen, openMobile, closeMobile]
  );

  return <NavContext.Provider value={value}>{children}</NavContext.Provider>;
}

function useNav() {
  const ctx = useContext(NavContext);
  if (!ctx) throw new Error("NavProvider missing");
  return ctx;
}

/* ---------------- Desktop sidebar ---------------- */

export function Sidebar() {
  const { collapsed, toggleCollapsed } = useNav();
  const pathname = usePathname();

  return (
    <aside
      className={cn(
        "hidden md:flex shrink-0 flex-col sticky top-0 h-dvh border-r border-line-soft/80",
        "transition-[width] duration-300 ease-premium",
        collapsed ? "w-[72px]" : "w-64"
      )}
      aria-label="Navigasi utama"
    >
      <div className={cn("px-4 pt-6 pb-5", collapsed && "px-3")}>
        <div className={cn("flex items-center", collapsed ? "justify-center" : "justify-between")}>
          <div className={cn("flex items-center gap-2.5", collapsed && "justify-center")}>
            <Monogram />
            {!collapsed && (
              <div className="leading-tight">
                <p className="font-serif text-[15px] tracking-tight text-ink">Pikiren Sideban</p>
                <p className="text-[10.5px] text-ink-mute mt-0.5 tracking-wide">by dr. miskhel</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <nav className="flex-1 px-2.5 flex flex-col gap-0.5">
        {NAV.map((it) => {
          const active = isActive(pathname, it.href);
          const Icon = it.icon;
          return (
            <Link
              key={it.href}
              href={it.href}
              title={collapsed ? it.label : undefined}
              className={cn(
                "group relative flex items-center rounded-xl text-[13.5px] transition duration-150 ease-premium",
                collapsed ? "h-10 w-10 mx-auto justify-center" : "h-10 px-3 gap-3",
                active
                  ? "text-ink bg-elevated/80 ring-1 ring-line/60"
                  : "text-ink-soft hover:text-ink hover:bg-elevated/50"
              )}
            >
              {active && !collapsed && (
                <span className="absolute left-0 top-2 bottom-2 w-[2.5px] rounded-full bg-accent" />
              )}
              <Icon className={cn("h-[18px] w-[18px] shrink-0", active && "text-accent")} />
              {!collapsed && <span>{it.label}</span>}
            </Link>
          );
        })}
      </nav>

      <div className={cn("px-2.5 pb-4 pt-2 mt-2 border-t border-line-soft/70")}>
        <button
          onClick={toggleCollapsed}
          aria-label={collapsed ? "Bentangkan sidebar" : "Ciutkan sidebar"}
          className={cn(
            "flex items-center rounded-xl text-[12px] text-ink-mute hover:text-ink-soft hover:bg-elevated/50",
            "transition duration-150",
            collapsed ? "h-9 w-9 mx-auto justify-center" : "h-9 px-3 gap-2 w-full"
          )}
        >
          <CollapseIcon className={cn("h-4 w-4 transition-transform duration-300", collapsed && "rotate-180")} />
          {!collapsed && <span>Ciutkan</span>}
        </button>
      </div>
    </aside>
  );
}

/* ---------------- Mobile top bar ---------------- */

export function MobileTopBar() {
  const { openMobile } = useNav();
  return (
    <header className="md:hidden sticky top-0 z-30 bg-base/80 backdrop-blur-xl border-b border-line-soft px-4 pt-3 pb-3 supports-[backdrop-filter]:bg-base/60">
      <div className="flex items-center justify-between">
        <button
          onClick={openMobile}
          aria-label="Buka menu"
          className="h-9 w-9 -ml-2 flex items-center justify-center rounded-xl text-ink-soft hover:text-ink hover:bg-elevated/60 transition"
        >
          <MenuIcon className="h-5 w-5" />
        </button>
        <div className="text-center leading-tight">
          <p className="font-serif text-[15px] tracking-tight text-ink">Pikiren Sideban</p>
          <p className="text-[10px] text-ink-mute -mt-0.5 tracking-wide">by dr. miskhel</p>
        </div>
        <div className="h-9 w-9" />
      </div>
    </header>
  );
}

/* ---------------- Mobile drawer ---------------- */

export function MobileDrawer() {
  const { mobileOpen, closeMobile } = useNav();
  const pathname = usePathname();

  // ESC to close
  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeMobile();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileOpen, closeMobile]);

  return (
    <div
      className={cn(
        "md:hidden fixed inset-0 z-50",
        mobileOpen ? "pointer-events-auto" : "pointer-events-none"
      )}
      aria-hidden={!mobileOpen}
    >
      {/* Backdrop */}
      <div
        onClick={closeMobile}
        className={cn(
          "absolute inset-0 bg-base/70 backdrop-blur-sm transition-opacity duration-300 ease-premium",
          mobileOpen ? "opacity-100" : "opacity-0"
        )}
      />
      {/* Drawer panel */}
      <aside
        className={cn(
          "absolute left-0 top-0 h-dvh w-[78%] max-w-[300px] bg-surface border-r border-line-soft",
          "shadow-[10px_0_40px_-20px_rgba(0,0,0,0.6)]",
          "transition-transform duration-300 ease-premium",
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        )}
        role="dialog"
        aria-modal="true"
        aria-label="Navigasi"
      >
        <div className="px-5 pt-6 pb-5 flex items-start justify-between">
          <div className="flex items-center gap-2.5">
            <Monogram />
            <div className="leading-tight">
              <p className="font-serif text-[15px] tracking-tight text-ink">Pikiren Sideban</p>
              <p className="text-[10.5px] text-ink-mute mt-0.5 tracking-wide">by dr. miskhel</p>
            </div>
          </div>
          <button
            onClick={closeMobile}
            aria-label="Tutup menu"
            className="h-9 w-9 -mr-1 flex items-center justify-center rounded-xl text-ink-soft hover:text-ink hover:bg-elevated/60 transition"
          >
            <CloseIcon className="h-5 w-5" />
          </button>
        </div>

        <nav className="px-3 flex flex-col gap-0.5">
          {NAV.map((it) => {
            const active = isActive(pathname, it.href);
            const Icon = it.icon;
            return (
              <Link
                key={it.href}
                href={it.href}
                onClick={closeMobile}
                className={cn(
                  "relative flex items-center gap-3 rounded-xl h-11 px-3.5 text-[14px] transition",
                  active
                    ? "text-ink bg-elevated/80 ring-1 ring-line/60"
                    : "text-ink-soft hover:text-ink hover:bg-elevated/50"
                )}
              >
                {active && (
                  <span className="absolute left-0 top-2 bottom-2 w-[2.5px] rounded-full bg-accent" />
                )}
                <Icon className={cn("h-[18px] w-[18px]", active && "text-accent")} />
                <span>{it.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="absolute inset-x-0 bottom-0 px-5 pb-[max(env(safe-area-inset-bottom),16px)] pt-4 border-t border-line-soft/70">
          <p className="text-[11px] text-ink-mute tracking-wide">Tenang. Lambat. Sengaja.</p>
        </div>
      </aside>
    </div>
  );
}

/* ---------------- Icons ---------------- */

function Monogram() {
  return (
    <span className="grid place-items-center h-9 w-9 rounded-xl bg-elevated-2 ring-1 ring-line/70 font-serif text-[15px] text-accent">
      PS
    </span>
  );
}

const ico = (props: React.SVGProps<SVGSVGElement>) => ({
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  ...props
});

function HomeIcon(props: React.SVGProps<SVGSVGElement>) {
  return (<svg {...ico(props)}><path d="M3.5 11.5 12 4l8.5 7.5" /><path d="M5.5 10.5V20h13v-9.5" /><path d="M10 20v-5h4v5" /></svg>);
}
function InboxIcon(props: React.SVGProps<SVGSVGElement>) {
  return (<svg {...ico(props)}><path d="M4 13h4l2 3h4l2-3h4" /><path d="M4 13l1.5-7h13L20 13v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z" /></svg>);
}
function ProjectIcon(props: React.SVGProps<SVGSVGElement>) {
  return (<svg {...ico(props)}><rect x="3.5" y="5" width="17" height="14" rx="2.5" /><path d="M3.5 9.5h17" /><path d="M8 13.5h5" /></svg>);
}
function AreaIcon(props: React.SVGProps<SVGSVGElement>) {
  return (<svg {...ico(props)}><circle cx="12" cy="12" r="8" /><circle cx="12" cy="12" r="3.2" /></svg>);
}
function ResourceIcon(props: React.SVGProps<SVGSVGElement>) {
  return (<svg {...ico(props)}><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H19v17H6.5A2.5 2.5 0 0 1 4 17.5z" /><path d="M7 3v17" /></svg>);
}
function ArchiveIcon(props: React.SVGProps<SVGSVGElement>) {
  return (<svg {...ico(props)}><rect x="3.5" y="4.5" width="17" height="4" rx="1.4" /><path d="M5 8.5v10a1.5 1.5 0 0 0 1.5 1.5h11a1.5 1.5 0 0 0 1.5-1.5v-10" /><path d="M10 12.5h4" /></svg>);
}
function SearchIcon(props: React.SVGProps<SVGSVGElement>) {
  return (<svg {...ico(props)}><circle cx="11" cy="11" r="6.5" /><path d="m20 20-3.6-3.6" /></svg>);
}
function CollapseIcon(props: React.SVGProps<SVGSVGElement>) {
  return (<svg {...ico(props)}><path d="M14 7l-5 5 5 5" /><path d="M19 5v14" /></svg>);
}
function MenuIcon(props: React.SVGProps<SVGSVGElement>) {
  return (<svg {...ico(props)}><path d="M4 7h16" /><path d="M4 12h16" /><path d="M4 17h10" /></svg>);
}
function CloseIcon(props: React.SVGProps<SVGSVGElement>) {
  return (<svg {...ico(props)}><path d="M6 6l12 12" /><path d="M18 6 6 18" /></svg>);
}
