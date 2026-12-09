import React from 'react'

// kotak placeholder abu-abu berkedip saat data masih dimuat
export const Skeleton = ({ className = '', ...props }) => {
  return (
    <div
      className={`animate-pulse rounded-xl bg-slate-200/80 ${className}`}
      {...props}
    />
  )
}

// skeleton loading berbentuk grid kartu barang untuk halaman katalog
export const ItemCardSkeleton = ({ count = 6 }) => {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="flex flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-xs"
        >
          <div className="h-48 w-full animate-pulse bg-slate-200" />
          <div className="flex flex-1 flex-col p-5 space-y-3">
            <div className="h-5 w-3/4 animate-pulse rounded-lg bg-slate-200" />
            <div className="h-4 w-full animate-pulse rounded-lg bg-slate-100" />
            <div className="h-4 w-2/3 animate-pulse rounded-lg bg-slate-100" />
            <div className="mt-2 flex gap-2 pt-2">
              <div className="h-4 w-16 animate-pulse rounded-md bg-slate-200" />
              <div className="h-4 w-24 animate-pulse rounded-md bg-slate-200" />
            </div>
            <div className="mt-auto pt-4">
              <div className="h-10 w-full animate-pulse rounded-xl bg-slate-200" />
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

// skeleton loading untuk halaman detail barang
export const ItemDetailSkeleton = () => {
  return (
    <div className="grid gap-8 lg:grid-cols-5 animate-fade-in">
      {/* Left: Image + Desc */}
      <div className="lg:col-span-3 space-y-6">
        <div className="h-72 w-full sm:h-96 animate-pulse rounded-2xl bg-slate-200" />
        <div className="rounded-2xl border border-gray-100 bg-white p-6 space-y-3">
          <div className="h-4 w-24 animate-pulse rounded bg-slate-200" />
          <div className="h-4 w-full animate-pulse rounded bg-slate-100" />
          <div className="h-4 w-5/6 animate-pulse rounded bg-slate-100" />
          <div className="h-4 w-4/6 animate-pulse rounded bg-slate-100" />
        </div>
      </div>

      {/* Right: Info + Form */}
      <div className="lg:col-span-2 space-y-6">
        <div className="space-y-3">
          <div className="flex gap-2">
            <div className="h-6 w-24 animate-pulse rounded-full bg-slate-200" />
            <div className="h-6 w-20 animate-pulse rounded-full bg-slate-200" />
          </div>
          <div className="h-8 w-3/4 animate-pulse rounded-xl bg-slate-200" />
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 space-y-4">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 animate-pulse rounded-xl bg-slate-200" />
            <div className="h-4 w-28 animate-pulse rounded bg-slate-100" />
          </div>
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 animate-pulse rounded-xl bg-slate-200" />
            <div className="h-4 w-36 animate-pulse rounded bg-slate-100" />
          </div>
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 animate-pulse rounded-xl bg-slate-200" />
            <div className="h-4 w-32 animate-pulse rounded bg-slate-100" />
          </div>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 space-y-4">
          <div className="h-5 w-32 animate-pulse rounded bg-slate-200" />
          <div className="h-4 w-full animate-pulse rounded bg-slate-100" />
          <div className="h-24 w-full animate-pulse rounded-xl bg-slate-100" />
          <div className="h-10 w-full animate-pulse rounded-xl bg-slate-200" />
        </div>
      </div>
    </div>
  )
}

// skeleton loading untuk kartu statistik dan daftar aktivitas di dashboard
export const DashboardSkeleton = () => {
  return (
    <div className="space-y-8 animate-fade-in">
      {/* 3 Metric Cards */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={i}
            className="rounded-2xl border border-gray-100 bg-white p-6 shadow-xs"
          >
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 animate-pulse rounded-2xl bg-slate-200" />
              <div className="space-y-2 flex-1">
                <div className="h-4 w-24 animate-pulse rounded bg-slate-100" />
                <div className="h-8 w-16 animate-pulse rounded-lg bg-slate-200" />
              </div>
            </div>
            <div className="mt-4 h-4 w-3/4 animate-pulse rounded bg-slate-100" />
          </div>
        ))}
      </div>

      {/* 2 Activity Columns */}
      <div className="mt-10 grid gap-8 lg:grid-cols-2">
        {Array.from({ length: 2 }).map((_, col) => (
          <div
            key={col}
            className="rounded-2xl border border-gray-100 bg-white shadow-xs overflow-hidden"
          >
            <div className="border-b border-gray-100 bg-gray-50/60 px-6 py-4 flex items-center justify-between">
              <div className="h-5 w-32 animate-pulse rounded bg-slate-200" />
              <div className="h-4 w-16 animate-pulse rounded bg-slate-200" />
            </div>
            <div className="p-6 space-y-4">
              {Array.from({ length: 3 }).map((_, row) => (
                <div
                  key={row}
                  className="flex items-center justify-between gap-4 py-2 border-b border-gray-50 last:border-0"
                >
                  <div className="flex items-center gap-3 flex-1">
                    <div className="h-10 w-10 animate-pulse rounded-xl bg-slate-200 shrink-0" />
                    <div className="space-y-1.5 flex-1">
                      <div className="h-4 w-3/4 animate-pulse rounded bg-slate-200" />
                      <div className="h-3 w-1/2 animate-pulse rounded bg-slate-100" />
                    </div>
                  </div>
                  <div className="h-6 w-20 animate-pulse rounded-full bg-slate-200" />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// skeleton loading untuk daftar klaim user maupun admin
export const ClaimsListSkeleton = ({ count = 3 }) => {
  return (
    <div className="space-y-4 animate-fade-in">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="rounded-2xl border border-gray-100 bg-white p-5 shadow-xs"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
            <div className="h-20 w-20 animate-pulse rounded-xl bg-slate-200 shrink-0" />
            <div className="flex-1 space-y-3 min-w-0">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1.5 flex-1">
                  <div className="h-5 w-1/2 animate-pulse rounded bg-slate-200" />
                  <div className="h-3 w-1/4 animate-pulse rounded bg-slate-100" />
                </div>
                <div className="h-6 w-24 animate-pulse rounded-full bg-slate-200" />
              </div>
              <div className="h-14 w-full animate-pulse rounded-xl bg-slate-100" />
              <div className="flex gap-2 pt-1">
                <div className="h-8 w-24 animate-pulse rounded-lg bg-slate-200" />
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

// skeleton loading berbentuk tabel untuk daftar pengguna admin
export const TableSkeleton = ({ rows = 5, cols = 4 }) => {
  return (
    <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-xs animate-fade-in">
      <div className="border-b border-gray-100 bg-gray-50/60 px-6 py-4 flex gap-4">
        {Array.from({ length: cols }).map((_, c) => (
          <div key={c} className="h-4 w-24 animate-pulse rounded bg-slate-200 flex-1" />
        ))}
      </div>
      <div className="divide-y divide-gray-100 px-6">
        {Array.from({ length: rows }).map((_, r) => (
          <div key={r} className="py-4 flex items-center gap-4">
            <div className="h-10 w-10 animate-pulse rounded-full bg-slate-200 shrink-0" />
            <div className="flex-1 space-y-1.5">
              <div className="h-4 w-1/3 animate-pulse rounded bg-slate-200" />
              <div className="h-3 w-1/4 animate-pulse rounded bg-slate-100" />
            </div>
            <div className="h-6 w-20 animate-pulse rounded-full bg-slate-200" />
            <div className="h-8 w-24 animate-pulse rounded-lg bg-slate-200" />
          </div>
        ))}
      </div>
    </div>
  )
}

// skeleton loading untuk daftar masukan/feedback user
export const FeedbackListSkeleton = ({ count = 3 }) => {
  return (
    <div className="space-y-4 animate-fade-in">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="rounded-2xl border border-gray-100 bg-white p-5 shadow-xs space-y-3"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 animate-pulse rounded-full bg-slate-200" />
              <div className="space-y-1.5">
                <div className="h-4 w-32 animate-pulse rounded bg-slate-200" />
                <div className="h-3 w-40 animate-pulse rounded bg-slate-100" />
              </div>
            </div>
            <div className="h-8 w-8 animate-pulse rounded-lg bg-slate-200" />
          </div>
          <div className="h-12 w-full animate-pulse rounded-xl bg-slate-100" />
        </div>
      ))}
    </div>
  )
}

export default Skeleton
