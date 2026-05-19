import Link from "next/link";

export default function StatsCards({
  stats
}: {
  stats: { projects: number; inbox: number; resources: number; archives: number };
}) {
  const items = [
    { label: "Active Projects", value: stats.projects, href: "/projects" },
    { label: "Inbox", value: stats.inbox, href: "/inbox" },
    { label: "Resources", value: stats.resources, href: "/resources" },
    { label: "Archives", value: stats.archives, href: "/archives" }
  ];
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
      {items.map((it) => (
        <Link
          key={it.label}
          href={it.href}
          className="group card-interactive px-4 py-4 flex flex-col"
        >
          <p className="text-[11px] uppercase tracking-[0.14em] text-ink-mute">{it.label}</p>
          <p className="mt-2 font-serif text-[28px] leading-none tracking-tight text-ink group-hover:text-accent transition-colors">
            {it.value}
          </p>
        </Link>
      ))}
    </div>
  );
}
