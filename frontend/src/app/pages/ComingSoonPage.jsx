import { useLocation } from "react-router-dom";
import { Construction } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function ComingSoonPage({ title, description }) {
  const location = useLocation();
  const pageTitle =
    title ||
    location.pathname
      .split("/")
      .filter(Boolean)
      .pop()
      ?.replace(/-/g, " ")
      .replace(/\b\w/g, (c) => c.toUpperCase()) ||
    "Module";

  return (
    <div className="mx-auto max-w-lg pt-8">
      <Card className="border-border/60 shadow-sm">
        <CardHeader className="text-center">
          <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-muted">
            <Construction className="h-6 w-6 text-muted-foreground" />
          </div>
          <CardTitle>{pageTitle}</CardTitle>
          <CardDescription>
            {description || "This module will be available in an upcoming sprint."}
          </CardDescription>
        </CardHeader>
        <CardContent className="text-center text-sm text-muted-foreground">
          You have permission to view this area. Implementation is in progress.
        </CardContent>
      </Card>
    </div>
  );
}
