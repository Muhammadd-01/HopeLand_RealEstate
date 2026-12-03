export default function Loading() {
  return (
    <div className="container-x py-16" aria-busy="true" aria-live="polite">
      <div className="skeleton h-10 w-2/3 max-w-md rounded" />
      <div className="skeleton mt-4 h-5 w-1/2 max-w-sm rounded" />
      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="overflow-hidden rounded-[10px] border border-line bg-surface">
            <div className="skeleton aspect-[4/3]" />
            <div className="space-y-3 p-5">
              <div className="skeleton h-5 w-3/4 rounded" />
              <div className="skeleton h-4 w-1/2 rounded" />
            </div>
          </div>
        ))}
      </div>
      <span className="sr-only">Loading…</span>
    </div>
  );
}
