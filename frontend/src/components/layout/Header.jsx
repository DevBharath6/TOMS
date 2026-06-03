import { Menu, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import BrandingMark from "@/components/layout/BrandingMark";
import UserMenu from "./UserMenu";

export default function Header({ title, description, onMenuClick }) {
  return (
    <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between border-b border-border/60 bg-background/80 px-4 backdrop-blur-md md:px-6">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          className="shrink-0 md:hidden"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </Button>
        <BrandingMark size="sm" showName={false} className="shrink-0 md:hidden" />
        <div className="min-w-0">
          {title && (
            <h1 className="truncate text-sm font-semibold tracking-tight md:text-base">
              {title}
            </h1>
          )}
          {description && (
            <p className="hidden truncate text-xs text-muted-foreground sm:block">
              {description}
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-1">
        <Button
          variant="outline"
          size="sm"
          className="hidden gap-2 text-muted-foreground sm:flex"
          onClick={() => window.dispatchEvent(new KeyboardEvent("keydown", { key: "k", ctrlKey: true }))}
        >
          <Search className="h-3.5 w-3.5" />
          <span className="text-xs">Search</span>
          <kbd className="rounded border bg-muted px-1 text-[10px]">Ctrl+K</kbd>
        </Button>
        <UserMenu />
      </div>
    </header>
  );
}
