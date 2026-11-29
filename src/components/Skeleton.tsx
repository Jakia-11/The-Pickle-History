export function ProductCardSkeleton() {
  return (
    <div className="rounded-md border border-[#E8DCC4] bg-white overflow-hidden animate-pulse">
      <div className="aspect-square bg-[#F4EBD9]" />
      <div className="p-4 space-y-3">
        <div className="h-3 w-1/2 rounded bg-[#E8DCC4]" />
        <div className="h-5 w-4/5 rounded bg-[#E8DCC4]" />
        <div className="space-y-1.5 pt-2">
          <div className="h-2.5 w-full rounded bg-[#F4EBD9]" />
          <div className="h-2.5 w-full rounded bg-[#F4EBD9]" />
          <div className="h-2.5 w-full rounded bg-[#F4EBD9]" />
        </div>
        <div className="pt-3 flex items-center justify-between">
          <div className="h-5 w-16 rounded bg-[#E8DCC4]" />
          <div className="h-9 w-24 rounded bg-[#E8DCC4]" />
        </div>
      </div>
    </div>
  );
}

export function PageSkeleton() {
  return (
    <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-12 animate-pulse space-y-8">
      <div className="h-8 w-64 rounded bg-[#E8DCC4]" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <ProductCardSkeleton />
        <ProductCardSkeleton />
        <ProductCardSkeleton />
      </div>
    </div>
  );
}
