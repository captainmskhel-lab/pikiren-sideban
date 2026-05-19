export default function EmptyState({
  title,
  description,
  icon
}: {
  title: string;
  description?: string;
  icon?: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-dashed border-line/70 bg-elevated/30
                    flex flex-col items-center text-center py-12 px-6">
      {icon && <div className="mb-3 text-ink-mute">{icon}</div>}
      <p className="font-serif text-[17px] tracking-tight text-ink-soft">{title}</p>
      {description && (
        <p className="mt-2 text-[13.5px] text-ink-mute max-w-sm leading-relaxed">
          {description}
        </p>
      )}
    </div>
  );
}
