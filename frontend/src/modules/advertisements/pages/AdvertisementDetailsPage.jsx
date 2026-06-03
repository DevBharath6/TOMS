import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { ArrowLeft, ExternalLink, Loader2, Pencil, Trash2 } from "lucide-react";
import ImageUpload from "@/components/common/ImageUpload";
import PageContainer from "@/components/common/PageContainer";
import PermissionGuard from "@/components/common/PermissionGuard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ROUTES } from "@/constants/routes";
import { PERMISSIONS } from "@/constants/rbac";
import {
  advertisementStatusLabels,
  advertisementTypeLabels,
  displayAreaLabels,
  formatAdvertisementDates,
} from "@/modules/advertisements/constants/advertisementLabels";
import {
  useAdvertisement,
  useDeleteAdvertisement,
  useRemoveAdvertisementImage,
  useUploadAdvertisementImage,
} from "@/modules/advertisements/hooks/useAdvertisements";

function InfoRow({ label, value, children }) {
  return (
    <div className="flex flex-col gap-1 sm:flex-row sm:justify-between sm:gap-4">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="text-sm font-medium sm:text-right">{children ?? value ?? "—"}</dd>
    </div>
  );
}

function StatusBadge({ status }) {
  const variants = {
    draft: "secondary",
    active: "success",
    expired: "outline",
  };
  return (
    <Badge variant={variants[status] || "outline"}>
      {advertisementStatusLabels[status] || status}
    </Badge>
  );
}

export default function AdvertisementDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: advertisement, isLoading, isError, error, refetch } = useAdvertisement(id);
  const deleteMutation = useDeleteAdvertisement();
  const uploadMutation = useUploadAdvertisementImage(id);
  const removeMutation = useRemoveAdvertisementImage(id);

  const handleDelete = () => {
    if (!window.confirm(`Delete "${advertisement?.title}"? This cannot be undone.`)) return;
    deleteMutation.mutate(id, {
      onSuccess: () => {
        toast.success("Advertisement deleted");
        navigate(ROUTES.ADVERTISEMENTS, { replace: true });
      },
    });
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-24">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (isError || !advertisement) {
    return (
      <div className="space-y-4">
        <Button variant="ghost" asChild>
          <Link to={ROUTES.ADVERTISEMENTS}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to advertisements
          </Link>
        </Button>
        <div className="rounded-md border border-destructive/50 bg-destructive/10 p-4 text-sm text-destructive">
          {error?.message || "Advertisement not found"}
        </div>
      </div>
    );
  }

  return (
    <PageContainer
      title={advertisement.title}
      description={advertisement.subtitle || advertisementTypeLabels[advertisement.advertisementType]}
      actions={
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" asChild>
            <Link to={ROUTES.ADVERTISEMENTS}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back
            </Link>
          </Button>
          <PermissionGuard permission={PERMISSIONS.ADVERTISEMENTS_EDIT}>
            <Button asChild>
              <Link to={ROUTES.ADVERTISEMENT_EDIT.replace(":id", id)}>
                <Pencil className="mr-2 h-4 w-4" />
                Edit
              </Link>
            </Button>
          </PermissionGuard>
          <PermissionGuard permission={PERMISSIONS.ADVERTISEMENTS_DELETE}>
            <Button
              variant="destructive"
              disabled={deleteMutation.isPending}
              onClick={handleDelete}
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Delete
            </Button>
          </PermissionGuard>
        </div>
      }
    >
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="border-border/60 lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="text-base">Content</CardTitle>
              <StatusBadge status={advertisement.status} />
            </div>
            <CardDescription>Portal-facing copy and call-to-action</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {advertisement.description && (
              <p className="text-sm leading-relaxed text-muted-foreground">{advertisement.description}</p>
            )}
            <dl className="space-y-3">
              <InfoRow
                label="Type"
                value={advertisementTypeLabels[advertisement.advertisementType]}
              />
              <InfoRow
                label="Display area"
                value={displayAreaLabels[advertisement.displayArea] || advertisement.displayArea}
              />
              <InfoRow label="Display order" value={advertisement.displayOrder ?? 0} />
              <InfoRow
                label="Schedule"
                value={formatAdvertisementDates(advertisement.startDate, advertisement.endDate)}
              />
              {advertisement.ctaUrl ? (
                <InfoRow label="Call to action">
                  <a
                    href={advertisement.ctaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-primary hover:underline"
                  >
                    {advertisement.ctaLabel || advertisement.ctaUrl}
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </InfoRow>
              ) : (
                <InfoRow label="Call to action" value="—" />
              )}
            </dl>
          </CardContent>
        </Card>

        <Card className="border-border/60">
          <CardHeader>
            <CardTitle className="text-base">Image</CardTitle>
            <CardDescription>Banner or card artwork for the portal</CardDescription>
          </CardHeader>
          <CardContent>
            <PermissionGuard
              permission={PERMISSIONS.ADVERTISEMENTS_EDIT}
              fallback={
                advertisement.imageUrl ? (
                  <img
                    src={advertisement.imageUrl}
                    alt={advertisement.title}
                    className="h-40 w-full rounded-md border object-cover"
                  />
                ) : (
                  <p className="text-sm text-muted-foreground">No image uploaded</p>
                )
              }
            >
              <ImageUpload
                imageUrl={advertisement.imageUrl}
                alt={advertisement.title}
                description="JPEG, PNG, WebP, or GIF — max 5 MB"
                uploadLabel="Upload image"
                onUpload={async (file) => {
                  try {
                    await uploadMutation.mutateAsync(file);
                    toast.success("Image uploaded");
                  } catch (err) {
                    toast.error(err.message || "Upload failed");
                    throw err;
                  }
                }}
                onRemove={async () => {
                  try {
                    await removeMutation.mutateAsync();
                    toast.success("Image removed");
                  } catch (err) {
                    toast.error(err.message || "Remove failed");
                    throw err;
                  }
                }}
                isUploading={uploadMutation.isPending}
                isRemoving={removeMutation.isPending}
                previewClassName="h-40 w-full rounded-md border object-cover"
              />
            </PermissionGuard>
          </CardContent>
        </Card>
      </div>

      <Card className="mt-6 border-border/60 border-dashed">
        <CardHeader>
          <CardTitle className="text-base">Audit</CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="grid gap-3 text-sm sm:grid-cols-2">
            <InfoRow
              label="Created"
              value={new Date(advertisement.createdAt).toLocaleString()}
            />
            <InfoRow
              label="Updated"
              value={new Date(advertisement.updatedAt).toLocaleString()}
            />
          </dl>
          <Button variant="ghost" size="sm" className="mt-4" onClick={() => refetch()}>
            Refresh
          </Button>
        </CardContent>
      </Card>
    </PageContainer>
  );
}
