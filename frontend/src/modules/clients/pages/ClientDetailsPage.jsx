import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Loader2, Mail, MapPin, Pencil, Phone, User } from "lucide-react";
import PageContainer from "@/components/common/PageContainer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import ClientFormModal from "@/modules/clients/components/ClientFormModal";
import { useClient } from "@/modules/clients/hooks/useClients";
import { usePrograms } from "@/modules/programs/hooks/usePrograms";
import { usePermissions } from "@/hooks/usePermissions";
import { ROUTES } from "@/constants/routes";

export default function ClientDetailsPage() {
  const { id } = useParams();
  const [editOpen, setEditOpen] = useState(false);
  const { data: client, isLoading, isError, error } = useClient(id);
  const { canAccess } = usePermissions();
  const canViewPrograms = canAccess(ROUTES.PROGRAMS);
  const { data: programsData } = usePrograms(
    { page: 1, limit: 5, clientId: id },
    { enabled: canViewPrograms && Boolean(id) }
  );

  if (isLoading) {
    return (
      <div className="flex justify-center py-24">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (isError || !client) {
    return (
      <div className="space-y-4">
        <Button variant="ghost" asChild>
          <Link to={ROUTES.CLIENTS}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to clients
          </Link>
        </Button>
        <div className="rounded-md border border-destructive/50 bg-destructive/10 p-4 text-sm text-destructive">
          {error?.message || "Client not found"}
        </div>
      </div>
    );
  }

  return (
    <PageContainer
      title={client.clientName}
      description={`Client code: ${client.clientCode}`}
      actions={
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <Link to={ROUTES.CLIENTS}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back
            </Link>
          </Button>
          <Button onClick={() => setEditOpen(true)}>
            <Pencil className="mr-2 h-4 w-4" />
            Edit client
          </Button>
        </div>
      }
    >
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="border-border/60 lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">Client information</CardTitle>
              <Badge variant={client.status === "active" ? "success" : "secondary"}>
                {client.status === "active" ? "Active" : "Inactive"}
              </Badge>
            </div>
            <CardDescription>Core details and coordinator contact</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-xs font-medium text-muted-foreground">Location</p>
                <p className="text-sm">{client.location}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <User className="mt-0.5 h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-xs font-medium text-muted-foreground">Coordinator</p>
                <p className="text-sm">{client.coordinatorName}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="mt-0.5 h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-xs font-medium text-muted-foreground">Email</p>
                <p className="text-sm">{client.coordinatorEmail}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="mt-0.5 h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-xs font-medium text-muted-foreground">Phone</p>
                <p className="text-sm">{client.coordinatorPhone}</p>
              </div>
            </div>
            {client.notes && (
              <div className="sm:col-span-2">
                <p className="text-xs font-medium text-muted-foreground">Notes</p>
                <p className="mt-1 text-sm text-muted-foreground">{client.notes}</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-border/60">
          <CardHeader>
            <CardTitle className="text-base">Programs</CardTitle>
            <CardDescription>Training programs for this client</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {!canViewPrograms ? (
              <p className="text-sm text-muted-foreground">Programs are not visible for your role.</p>
            ) : programsData?.programs?.length ? (
              programsData.programs.map((program) => (
                <Link
                  key={program._id}
                  to={ROUTES.PROGRAM_DETAIL.replace(":id", program._id)}
                  className="block rounded-lg border p-3 transition-colors hover:bg-muted/50"
                >
                  <p className="font-medium">{program.programName}</p>
                  <p className="text-xs text-muted-foreground">
                    {program.programCode} · {program.status}
                  </p>
                </Link>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">No programs for this client yet.</p>
            )}
          </CardContent>
        </Card>
      </div>

      <ClientFormModal
        open={editOpen}
        onOpenChange={setEditOpen}
        mode="edit"
        client={client}
      />
    </PageContainer>
  );
}
