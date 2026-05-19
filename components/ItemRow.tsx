import Link from "next/link";
import type { Item } from "@/lib/types";
import { TYPE_LABELS } from "@/lib/types";
import { formatRelative, previewText } from "@/lib/utils";

export default function ItemRow({
  item,
  href,
  showType = false
}: {
  item: Item;
  href?: string;
  showType?: boolean;
}) {
  const body = (
    <>
      <div className="flex items-center gap-2 min-w-0">
        {showType && <span className="badge-muted shrink-0">{TYPE_LABELS[item.type]}</span>}
        <p className="font-medium text-[14.5px] text-ink truncate">
          {item.title || "Tanpa judul"}
        </p>
      </div>
      {item.content && (
        <p className="mt-1.5 text-[13.5px] text-ink-soft line-clamp-2 leading-relaxed">
          {previewText(item.content)}
        </p>
      )}
      <p className="mt-2 text-[11px] text-ink-faint tracking-wide">
        {formatRelative(item.updated_at)}
      </p>
    </>
  );
  return href ? (
    <Link href={href} className="card-interactive block p-4">
      {body}
    </Link>
  ) : (
    <div className="card p-4">{body}</div>
  );
}
