import { Button } from "@/components/ui/button";

export default function DraftRecoveryBanner({ savedAt, onRestore, onDismiss }) {
  const when = savedAt ? new Date(savedAt).toLocaleString() : "earlier";

  return (
    <div className="mb-4 flex flex-col gap-3 rounded-lg border border-amber-500/40 bg-amber-500/10 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm">
        A draft from <span className="font-medium">{when}</span> was found. Restore it?
      </p>
      <div className="flex shrink-0 gap-2">
        <Button type="button" size="sm" variant="outline" onClick={onDismiss}>
          Dismiss
        </Button>
        <Button type="button" size="sm" onClick={onRestore}>
          Restore draft
        </Button>
      </div>
    </div>
  );
}
