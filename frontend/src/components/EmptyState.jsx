export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="tg-card flex flex-col items-center justify-center px-6 py-14 text-center">
      {Icon && (
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-50 text-accent-600 ring-1 ring-accent-100">
          <Icon className="h-6 w-6" />
        </div>
      )}
      <h3 className="font-display text-base font-bold text-navy-950">{title}</h3>
      {description && (
        <p className="mt-1.5 max-w-md text-sm text-ink-muted">{description}</p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
