export default function Loading() {
  return (
    <div className="min-h-screen bg-slate-50">
      <div className="h-16 border-b border-slate-200 bg-white" />
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="h-72 animate-pulse rounded-3xl bg-slate-200/70 sm:h-96" />
        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-3"
            >
              <div className="aspect-square animate-pulse rounded-xl bg-slate-200/70" />
              <div className="mt-3 h-4 w-3/4 animate-pulse rounded bg-slate-200/70" />
              <div className="mt-2 h-5 w-1/3 animate-pulse rounded bg-slate-200/70" />
              <div className="mt-4 h-10 w-full animate-pulse rounded-xl bg-slate-200/70" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
