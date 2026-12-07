export function List({ title, items }: { title?: string; items: readonly string[] }) {
  return (
    <div>
      {title && <h3 className="mb-3 text-h3 font-extrabold">{title}</h3>}
      <ul className="flex flex-col gap-3">
        {items.map((s) => (
          <li key={s} className="flex gap-3 text-body">
            <span aria-hidden="true" className="mt-[11px] h-[2px] w-3 shrink-0 bg-fg" />
            {s}
          </li>
        ))}
      </ul>
    </div>
  );
}
