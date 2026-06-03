import ImageUpload from "@/components/common/ImageUpload";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  useRemoveProgramBanner,
  useUploadProgramBanner,
} from "@/modules/programs/hooks/usePrograms";
import { toast } from "@/lib/toast";

export default function ProgramBannerCard({ programId, bannerUrl }) {
  const uploadMutation = useUploadProgramBanner(programId);
  const removeMutation = useRemoveProgramBanner(programId);

  return (
    <Card className="border-border/60">
      <CardHeader>
        <CardTitle className="text-base">Program banner</CardTitle>
        <CardDescription>Optional cover image for this program</CardDescription>
      </CardHeader>
      <CardContent>
        <ImageUpload
          imageUrl={bannerUrl}
          alt="Program banner"
          uploadLabel="Upload banner"
          previewClassName="h-28 w-full max-w-lg rounded-md border object-cover"
          onUpload={async (file) => {
            try {
              await uploadMutation.mutateAsync(file);
              toast.success("Banner updated");
            } catch (err) {
              toast.error(err.message || "Upload failed");
            }
          }}
          onRemove={async () => {
            try {
              await removeMutation.mutateAsync();
              toast.success("Banner removed");
            } catch (err) {
              toast.error(err.message || "Remove failed");
            }
          }}
          isUploading={uploadMutation.isPending}
          isRemoving={removeMutation.isPending}
        />
      </CardContent>
    </Card>
  );
}
