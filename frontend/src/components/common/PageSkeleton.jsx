import { cn } from "@/lib/utils";

function Bone({ className }) {
  return <div className={cn("animate-pulse rounded-md bg-muted", className)} />;
}

export function ListPageSkeleton({ rows = 6 }) {
  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row">
        <Bone className="h-10 flex-1" />
        <Bone className="h-10 w-full sm:w-40" />
      </div>
      <div className="rounded-lg border">
        <div className="border-b p-4">
          <Bone className="h-4 w-1/3" />
        </div>
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="flex gap-4 border-b p-4 last:border-0">
            <Bone className="h-4 w-24" />
            <Bone className="h-4 flex-1" />
            <Bone className="h-4 w-20" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function DetailPageSkeleton() {
  return (
    <div className="space-y-6">
      <Bone className="h-8 w-64" />
      <Bone className="h-4 w-96 max-w-full" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Bone key={i} className="h-24" />
        ))}
      </div>
      <Bone className="h-64 w-full" />
    </div>
  );
}

export default ListPageSkeleton;
