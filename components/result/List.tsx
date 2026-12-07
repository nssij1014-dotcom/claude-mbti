export function List({ title, items }: { title?: string; items: readonly string[] }) {
  return (
    <div className="rounded-card bg-bg-subtle p-5">
      {title && <h3 className="mb-2 text-h3 font-semibold">{title}</h3>}
      <ul className="flex flex-col gap-2">
        {items.map((s) => (
          <li key={s} className="flex gap-2 text-body">
            <span aria-hidden="true" className="mt-2.5 size-1.5 shrink-0 rounded-full bg-primary" />
            {s}
          </li>
        ))}
      </ul>
    </div>
  );
}
