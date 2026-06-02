import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export default function LoadingState({ message = "Loading…", className, size = "default" }) {
  const iconClass = size === "sm" ? "h-5 w-5" : "h-8 w-8";

  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-3 py-16 text-muted-foreground",
        className
      )}
      role="status"
      aria-live="polite"
    >
      <Loader2 className={cn(iconClass, "animate-spin")} />
      {message && <p className="text-sm">{message}</p>}
    </div>
  );
}
