"use client";

export default function DashboardSkeleton() {
  return (
    <div className="flex flex-1 flex-col bg-bg">
      <header className="border-b border-gray-300 px-6 py-4">
        <div className="mx-auto flex max-w-2xl items-center justify-between">
          <div className="h-6 w-24 animate-pulse rounded bg-gray-100" />
          <div className="h-4 w-20 animate-pulse rounded bg-gray-100" />
        </div>
      </header>
      <main className="mx-auto w-full max-w-2xl flex-1 px-6 py-8">
        <div className="flex flex-col gap-8">
          {/* Profile skeleton */}
          <div className="rounded-xl border border-gray-300 p-6">
            <div className="flex items-center gap-6 mb-6">
              <div className="h-20 w-20 rounded-full bg-gray-100 animate-pulse" />
              <div className="flex flex-col gap-2">
                <div className="h-4 w-32 animate-pulse rounded bg-gray-100" />
                <div className="h-3 w-48 animate-pulse rounded bg-gray-100" />
              </div>
            </div>
            <div className="flex flex-col gap-4">
              <div className="h-10 w-full animate-pulse rounded-lg bg-gray-100" />
              <div className="h-20 w-full animate-pulse rounded-lg bg-gray-100" />
              <div className="h-10 w-24 animate-pulse rounded-lg bg-gray-100" />
            </div>
          </div>

          {/* Links skeleton */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="h-6 w-24 animate-pulse rounded bg-gray-100" />
              <div className="h-10 w-28 animate-pulse rounded-lg bg-gray-100" />
            </div>
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="mb-3 rounded-xl border border-gray-300 bg-white p-4"
              >
                <div className="flex items-center gap-3">
                  <div className="h-5 w-5 animate-pulse rounded bg-gray-100" />
                  <div className="flex-1 flex flex-col gap-2">
                    <div className="h-4 w-32 animate-pulse rounded bg-gray-100" />
                    <div className="h-3 w-48 animate-pulse rounded bg-gray-100" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
