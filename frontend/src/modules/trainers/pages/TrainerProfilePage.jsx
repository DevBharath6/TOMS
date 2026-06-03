import { useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { ArrowLeft, Loader2, Pencil } from "lucide-react";
import ConfirmActionDialog from "@/components/common/ConfirmActionDialog";
import { ROUTES } from "@/constants/routes";
import { ROLE_LABELS } from "@/constants/roles";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  availabilityStatusLabels,
  trainerTypeLabels,
} from "@/modules/trainers/validations/trainerSchema";
import ImageUpload from "@/components/common/ImageUpload";
import {
  useDeactivateTrainer,
  useReactivateTrainer,
  useRemoveTrainerPhoto,
  useTrainer,
  useTrainerPrograms,
  useUploadTrainerPhoto,
} from "@/modules/trainers/hooks/useTrainers";
import { fetchTrainerDeactivationPreview } from "@/modules/trainers/services/trainerService";
import { useAuth } from "@/context/AuthContext";
import { ROLES } from "@/constants/roles";

function PlaceholderTab({ title, description }) {
  return (
    <Card className="border-border/60 border-dashed">
      <CardHeader>
        <CardTitle className="text-base">{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="text-sm text-muted-foreground">
        This section will be available in a future sprint.
      </CardContent>
    </Card>
  );
}

function InfoRow({ label, value }) {
  return (
    <div className="flex flex-col gap-1 sm:flex-row sm:justify-between sm:gap-4">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="text-sm font-medium sm:text-right">{value || "—"}</dd>
    </div>
  );
}

function ProgramStatusBadge({ status }) {
  const variants = {
    running: "success",
    upcoming: "default",
    completed: "secondary",
    paused: "warning",
    cancelled: "destructive",
  };

  return (
    <Badge variant={variants[status] || "outline"} className="capitalize">
      {status}
    </Badge>
  );
}

export default function TrainerProfilePage() {
  const { id } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get("tab") || "overview";

  const { user } = useAuth();
  const isOps = user?.role === ROLES.SUPER_ADMIN || user?.role === ROLES.OPERATIONS;

  const { data: trainer, isLoading, isError, error, refetch } = useTrainer(id);
  const { data: programs = [], isLoading: programsLoading } = useTrainerPrograms(id);
  const deactivateMutation = useDeactivateTrainer();
  const reactivateMutation = useReactivateTrainer();
  const uploadPhotoMutation = useUploadTrainerPhoto(id);
  const removePhotoMutation = useRemoveTrainerPhoto(id);

  const [deactivateOpen, setDeactivateOpen] = useState(false);
  const [reactivateOpen, setReactivateOpen] = useState(false);
  const [deactivateWarning, setDeactivateWarning] = useState("");

  if (isLoading) {
    return (
      <div className="flex justify-center py-24">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (isError || !trainer) {
    return (
      <div className="space-y-4">
        <Button variant="ghost" asChild>
          <Link to={ROUTES.TRAINERS}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to trainers
          </Link>
        </Button>
        <div className="rounded-md border border-destructive/50 bg-destructive/10 p-4 text-sm text-destructive">
          {error?.message || "Trainer not found"}
        </div>
      </div>
    );
  }

  const handleTabChange = (value) => {
    setSearchParams({ tab: value });
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Link to={ROUTES.TRAINERS} className="hover:text-foreground">
              Trainers
            </Link>
            <span>/</span>
            <span className="font-mono text-xs">{trainer.employeeId}</span>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
            {trainer.fullName}
          </h1>
          <p className="text-sm text-muted-foreground">
            {trainer.email} · {trainerTypeLabels[trainer.trainerType]} ·{" "}
            <span>{availabilityStatusLabels[trainer.availabilityStatus]}</span>
          </p>
        </div>
        <div className="flex shrink-0 gap-2">
          <Button variant="outline" asChild>
            <Link to={ROUTES.TRAINERS}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back
            </Link>
          </Button>
          <Button asChild>
            <Link to={ROUTES.TRAINER_EDIT.replace(":id", trainer._id)}>
              <Pencil className="mr-2 h-4 w-4" />
              Edit trainer
            </Link>
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
        <TabsList className="grid w-full grid-cols-3 lg:inline-flex lg:w-auto">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="programs">Programs</TabsTrigger>
          <TabsTrigger value="sessions">Sessions</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          {isOps && (
            <Card className="border-border/60">
              <CardHeader>
                <CardTitle className="text-base">Profile photo</CardTitle>
                <CardDescription>
                  Trainer photo for directories and scheduling (separate from login avatar)
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ImageUpload
                  imageUrl={trainer.profileImage}
                  alt={trainer.fullName}
                  uploadLabel="Upload photo"
                  previewClassName="h-24 w-24 rounded-full border object-cover"
                  onUpload={(file) => uploadPhotoMutation.mutateAsync(file)}
                  onRemove={() => removePhotoMutation.mutateAsync()}
                  isUploading={uploadPhotoMutation.isPending}
                  isRemoving={removePhotoMutation.isPending}
                />
              </CardContent>
            </Card>
          )}

          <Card className="border-border/60">
            <CardHeader>
              <CardTitle className="text-base">Linked user account</CardTitle>
              <CardDescription>Login credentials for this trainer profile</CardDescription>
            </CardHeader>
            <CardContent>
              {trainer.linkedUser ? (
                <dl className="space-y-3">
                  <InfoRow label="Login email" value={trainer.linkedUser.email} />
                  <InfoRow label="Role" value={ROLE_LABELS[trainer.linkedUser.role]} />
                  <div className="flex flex-col gap-1 sm:flex-row sm:justify-between sm:gap-4">
                    <dt className="text-sm text-muted-foreground">Account status</dt>
                    <dd>
                      <Badge variant={trainer.linkedUser.isActive ? "success" : "secondary"}>
                        {trainer.linkedUser.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </dd>
                  </div>
                  <InfoRow
                    label="Last login"
                    value={
                      trainer.linkedUser.lastLogin
                        ? new Date(trainer.linkedUser.lastLogin).toLocaleString()
                        : "Never"
                    }
                  />
                  {trainer.linkedUser.mustChangePassword && (
                    <p className="text-xs text-amber-700 dark:text-amber-400">
                      Password change required on next login.
                    </p>
                  )}
                  {isOps && trainer.linkedUser && (
                    <div className="flex flex-wrap gap-2 pt-2">
                      {trainer.linkedUser.isActive ? (
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={async () => {
                            try {
                              const preview = await fetchTrainerDeactivationPreview(id);
                              if (!preview.canDeactivate) {
                                setDeactivateWarning(
                                  `Cannot deactivate: ${preview.blockers?.join("; ")}`
                                );
                              } else {
                                setDeactivateWarning("");
                              }
                              setDeactivateOpen(true);
                            } catch (err) {
                              toast.error(err.message);
                            }
                          }}
                        >
                          Deactivate account
                        </Button>
                      ) : (
                        <Button size="sm" variant="outline" onClick={() => setReactivateOpen(true)}>
                          Reactivate account
                        </Button>
                      )}
                    </div>
                  )}
                </dl>
              ) : (
                <p className="text-sm text-muted-foreground">No linked user account.</p>
              )}
            </CardContent>
          </Card>

          <ConfirmActionDialog
            open={deactivateOpen}
            onOpenChange={setDeactivateOpen}
            title="Deactivate trainer account"
            description="The trainer will not be able to log in. Scheduling should be cleared first."
            confirmLabel="Deactivate"
            variant="destructive"
            warning={deactivateWarning}
            showReason
            isLoading={deactivateMutation.isPending}
            onConfirm={(reason) => {
              if (deactivateWarning.includes("Cannot deactivate")) {
                toast.error(deactivateWarning);
                return;
              }
              deactivateMutation.mutate(
                { id, reason },
                {
                  onSuccess: () => {
                    toast.success("Trainer deactivated");
                    setDeactivateOpen(false);
                    refetch();
                  },
                  onError: (err) => toast.error(err.message),
                }
              );
            }}
          />

          <ConfirmActionDialog
            open={reactivateOpen}
            onOpenChange={setReactivateOpen}
            title="Reactivate trainer account"
            description="The trainer will be able to log in again."
            confirmLabel="Reactivate"
            showReason
            isLoading={reactivateMutation.isPending}
            onConfirm={(reason) =>
              reactivateMutation.mutate(
                { id, reason },
                {
                  onSuccess: () => {
                    toast.success("Trainer reactivated");
                    setReactivateOpen(false);
                    refetch();
                  },
                  onError: (err) => toast.error(err.message),
                }
              )
            }
          />

          <div className="grid gap-4 md:grid-cols-2">
            <Card className="border-border/60">
              <CardHeader>
                <CardTitle className="text-base">Basic information</CardTitle>
              </CardHeader>
              <CardContent>
                <dl className="space-y-3">
                  <InfoRow label="Employee ID" value={trainer.employeeId} />
                  <InfoRow label="Email" value={trainer.email} />
                  <InfoRow label="Phone" value={trainer.phone} />
                  <InfoRow label="Alternate phone" value={trainer.alternatePhone} />
                  <InfoRow
                    label="Trainer type"
                    value={trainerTypeLabels[trainer.trainerType]}
                  />
                  <InfoRow
                    label="Experience"
                    value={
                      trainer.experience != null ? `${trainer.experience} years` : undefined
                    }
                  />
                </dl>
              </CardContent>
            </Card>

            <Card className="border-border/60">
              <CardHeader>
                <CardTitle className="text-base">Availability</CardTitle>
              </CardHeader>
              <CardContent>
                <dl className="space-y-3">
                  <InfoRow
                    label="Current status"
                    value={availabilityStatusLabels[trainer.availabilityStatus]}
                  />
                  <InfoRow
                    label="Skills"
                    value={trainer.skills?.length ? trainer.skills.join(", ") : undefined}
                  />
                </dl>
              </CardContent>
            </Card>
          </div>

          {trainer.notes && (
            <Card className="border-border/60">
              <CardHeader>
                <CardTitle className="text-base">Notes</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="whitespace-pre-wrap text-sm text-muted-foreground">
                  {trainer.notes}
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="programs">
          <Card className="border-border/60">
            <CardHeader>
              <CardTitle className="text-base">Programs assigned</CardTitle>
              <CardDescription>Programs where this trainer is primary or assigned.</CardDescription>
            </CardHeader>
            <CardContent>
              {programsLoading ? (
                <div className="flex justify-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                </div>
              ) : !programs.length ? (
                <p className="text-sm text-muted-foreground">No programs assigned yet.</p>
              ) : (
                <div className="rounded-lg border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Code</TableHead>
                        <TableHead>Program</TableHead>
                        <TableHead>Client</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Hours</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {programs.map((program) => (
                        <TableRow key={program._id}>
                          <TableCell className="font-mono text-xs text-muted-foreground">
                            {program.programCode}
                          </TableCell>
                          <TableCell>
                            <Link
                              to={ROUTES.PROGRAM_DETAIL.replace(":id", program._id)}
                              className="font-medium hover:underline"
                            >
                              {program.programName}
                            </Link>
                          </TableCell>
                          <TableCell>{program.clientId?.clientName || "—"}</TableCell>
                          <TableCell>
                            <ProgramStatusBadge status={program.status} />
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground">
                            {program.completedHours ?? 0} / {program.committedHours ?? 0}h
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="sessions">
          <PlaceholderTab
            title="Sessions"
            description="Scheduled and completed sessions for this trainer."
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
