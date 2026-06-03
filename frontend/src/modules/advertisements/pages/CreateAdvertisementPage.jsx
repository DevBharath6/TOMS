import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { ROUTES } from "@/constants/routes";
import PageContainer from "@/components/common/PageContainer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import AdvertisementForm from "@/modules/advertisements/components/AdvertisementForm";
import { useCreateAdvertisement } from "@/modules/advertisements/hooks/useAdvertisements";

export default function CreateAdvertisementPage() {
  const navigate = useNavigate();
  const createMutation = useCreateAdvertisement();

  const handleSubmit = (payload) => {
    createMutation.mutate(payload, {
      onSuccess: (advertisement) => {
        navigate(ROUTES.ADVERTISEMENT_DETAIL.replace(":id", advertisement._id), { replace: true });
      },
    });
  };

  return (
    <PageContainer
      title="Create advertisement"
      description="Add portal content for the student-facing experience"
      actions={
        <Button variant="outline" asChild>
          <Link to={ROUTES.ADVERTISEMENTS}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to advertisements
          </Link>
        </Button>
      }
    >
      <Card className="border-border/60">
        <CardHeader>
          <CardTitle>Advertisement details</CardTitle>
          <CardDescription>
            Set type, schedule, and call-to-action. Upload an image after saving.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <AdvertisementForm
            mode="create"
            onSubmit={handleSubmit}
            isLoading={createMutation.isPending}
            error={createMutation.error}
          />
        </CardContent>
      </Card>
    </PageContainer>
  );
}
