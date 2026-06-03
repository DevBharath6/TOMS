import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { usePermissions } from "@/hooks/usePermissions";
import { ROUTES } from "@/constants/routes";

export default function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const navigate = useNavigate();
  const { navigation } = usePermissions();

  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const q = query.trim().toLowerCase();
  const items = navigation.filter((item) =>
    !q ? true : item.label.toLowerCase().includes(q)
  );

  const go = (path) => {
    navigate(path);
    setOpen(false);
    setQuery("");
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="gap-0 p-0 sm:max-w-md">
        <DialogHeader className="border-b px-4 py-3">
          <DialogTitle className="sr-only">Command palette</DialogTitle>
          <div className="flex items-center gap-2">
            <Search className="h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search navigation…"
              className="border-0 shadow-none focus-visible:ring-0"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              autoFocus
            />
            <kbd className="hidden rounded border px-1.5 text-[10px] text-muted-foreground sm:inline">
              Esc
            </kbd>
          </div>
        </DialogHeader>
        <ul className="max-h-72 overflow-y-auto p-2">
          {items.map((item) => (
            <li key={item.key}>
              <button
                type="button"
                className="flex w-full rounded-md px-3 py-2 text-left text-sm hover:bg-muted"
                onClick={() => go(item.path)}
              >
                {item.label}
              </button>
            </li>
          ))}
          <li>
            <button
              type="button"
              className="flex w-full rounded-md px-3 py-2 text-left text-sm hover:bg-muted"
              onClick={() => go(ROUTES.PORTAL)}
            >
              Student portal (public)
            </button>
          </li>
          {!items.length && (
            <li className="px-3 py-6 text-center text-sm text-muted-foreground">No matches</li>
          )}
        </ul>
      </DialogContent>
    </Dialog>
  );
}
