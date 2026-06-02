import { cn } from "@/lib/utils";

/**
 * Sticky footer for form pages — save / cancel on mobile and desktop.
 */
export default function FormActions({ children, className }) {
  return (
    <div
      className={cn(
        "sticky bottom-0 z-10 -mx-1 mt-6 flex flex-wrap items-center justify-end gap-2 border-t bg-background/95 px-1 py-4 backdrop-blur supports-[backdrop-filter]:bg-background/80",
        className
      )}
    >
      {children}
    </div>
  );
}
