import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

const STEPS = [
  { id: 1, label: "Metadata" },
  { id: 2, label: "Upload" },
  { id: 3, label: "Validate" },
  { id: 4, label: "Preview" },
  { id: 5, label: "Import" },
];

export default function RunbookImportStepper({ currentStep }) {
  return (
    <nav aria-label="Import progress" className="mb-8">
      <ol className="flex flex-wrap items-center gap-2 sm:gap-0">
        {STEPS.map((step, index) => {
          const done = currentStep > step.id;
          const active = currentStep === step.id;
          return (
            <li key={step.id} className="flex items-center">
              <div
                className={cn(
                  "flex items-center gap-2 rounded-full px-3 py-1.5 text-sm transition-colors",
                  active && "bg-primary text-primary-foreground",
                  done && !active && "bg-muted text-foreground",
                  !done && !active && "text-muted-foreground"
                )}
              >
                <span
                  className={cn(
                    "flex h-6 w-6 items-center justify-center rounded-full text-xs font-medium",
                    active && "bg-primary-foreground/20",
                    done && !active && "bg-background",
                    !done && !active && "border border-border bg-background"
                  )}
                >
                  {done ? <Check className="h-3.5 w-3.5" /> : step.id}
                </span>
                <span className="hidden font-medium sm:inline">{step.label}</span>
              </div>
              {index < STEPS.length - 1 && (
                <div
                  className={cn(
                    "mx-1 hidden h-px w-6 sm:block md:w-12",
                    done ? "bg-primary" : "bg-border"
                  )}
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
