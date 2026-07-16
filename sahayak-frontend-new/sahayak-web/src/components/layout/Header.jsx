export default function Header({ title, subtitle, actions }) {
  return (
    <div className="sticky top-0 z-20 flex flex-col gap-4 border-b border-ink-100 bg-white/90 px-4 py-5 backdrop-blur sm:flex-row sm:items-center sm:justify-between sm:px-8 sm:py-6">
      <div className="min-w-0">
        <h1 className="font-display text-2xl font-semibold text-ink-900">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-ink-500">{subtitle}</p>}
      </div>
      {actions && <div className="flex shrink-0 items-center gap-3">{actions}</div>}
    </div>
  );
}
