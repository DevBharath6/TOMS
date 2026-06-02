import { cn } from "@/lib/utils";

export default function FormSection({ title, description, children, className }) {
  return (
    <section className={cn("space-y-4", className)}>
      {(title || description) && (
        <div className="space-y-1 border-b border-border/60 pb-3">
          {title && <h2 className="text-base font-semibold tracking-tight">{title}</h2>}
          {description && <p className="text-sm text-muted-foreground">{description}</p>}
        </div>
      )}
      <div className="space-y-4">{children}</div>
    </section>
  );
}
