import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Loader2 } from "lucide-react";
import { ROUTES } from "@/constants/routes";
import PageContainer from "@/components/common/PageContainer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { advertisementTypeLabels } from "@/modules/advertisements/constants/advertisementLabels";
import AdvertisementForm from "@/modules/advertisements/components/AdvertisementForm";
import { useAdvertisement, useUpdateAdvertisement } from "@/modules/advertisements/hooks/useAdvertisements";

export default function EditAdvertisementPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: advertisement, isLoading, isError, error } = useAdvertisement(id);
  const updateMutation = useUpdateAdvertisement();

  const handleSubmit = (payload) => {
    updateMutation.mutate(
      { id, payload },
      {
        onSuccess: () => {
          navigate(ROUTES.ADVERTISEMENT_DETAIL.replace(":id", id), { replace: true });
        },
      }
    );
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
          <Link to={ROUTES.ADVERTISEMENTS}>Back to advertisements</Link>
        </Button>
        <div className="rounded-md border border-destructive/50 bg-destructive/10 p-4 text-sm text-destructive">
          {error?.message || "Advertisement not found"}
        </div>
      </div>
    );
  }

  return (
    <PageContainer
      title={`Edit: ${advertisement.title}`}
      description={advertisementTypeLabels[advertisement.advertisementType] || advertisement.advertisementType}
      actions={
        <Button variant="outline" asChild>
          <Link to={ROUTES.ADVERTISEMENT_DETAIL.replace(":id", id)}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to details
          </Link>
        </Button>
      }
    >
      <Card className="border-border/60">
        <CardHeader>
          <CardTitle>Update advertisement</CardTitle>
          <CardDescription>Modify content, schedule, and visibility status.</CardDescription>
        </CardHeader>
        <CardContent>
          <AdvertisementForm
            mode="edit"
            advertisement={advertisement}
            onSubmit={handleSubmit}
            isLoading={updateMutation.isPending}
            error={updateMutation.error}
          />
        </CardContent>
      </Card>
    </PageContainer>
  );
}
