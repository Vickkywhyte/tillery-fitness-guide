"use client";

import { cn } from "@/lib/utils";

function Bone({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-lg bg-muted",
        className,
      )}
    />
  );
}

export function PageSkeleton() {
  return (
    <div className="space-y-6 pb-24">
      <div className="space-y-2">
        <Bone className="h-7 w-48" />
        <Bone className="h-4 w-64" />
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Bone className="h-24 rounded-xl" />
        <Bone className="h-24 rounded-xl" />
        <Bone className="col-span-2 h-24 rounded-xl sm:col-span-1" />
      </div>
      <Bone className="h-32 rounded-xl" />
      <Bone className="h-28 rounded-xl" />
    </div>
  );
}
