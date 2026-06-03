import { useRef } from "react";
import { ImageIcon, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const ACCEPT = "image/jpeg,image/png,image/webp,image/gif";

/**
 * Reusable image picker with preview, upload, and remove actions.
 */
export default function ImageUpload({
  imageUrl,
  alt = "Uploaded image",
  description = "JPEG, PNG, WebP, or GIF — max 5 MB",
  uploadLabel = "Upload image",
  onUpload,
  onRemove,
  isUploading = false,
  isRemoving = false,
  disabled = false,
  previewClassName = "h-24 w-40 rounded-md border object-cover",
  className,
}) {
  const fileInputRef = useRef(null);

  const handleChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !onUpload) return;
    try {
      await onUpload(file);
    } finally {
      e.target.value = "";
    }
  };

  return (
    <div className={cn("flex flex-col gap-4 sm:flex-row sm:items-start", className)}>
      <div
        className={cn(
          "flex shrink-0 items-center justify-center overflow-hidden rounded-md border bg-muted/30",
          !imageUrl && "h-24 w-40"
        )}
      >
        {imageUrl ? (
          <img src={imageUrl} alt={alt} className={previewClassName} />
        ) : (
          <div className="flex h-24 w-40 flex-col items-center justify-center gap-1 text-muted-foreground">
            <ImageIcon className="h-8 w-8 opacity-50" />
            <span className="text-xs">No image</span>
          </div>
        )}
      </div>
      <div className="space-y-2">
        {description && <p className="text-sm text-muted-foreground">{description}</p>}
        <div className="flex flex-wrap gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept={ACCEPT}
            className="hidden"
            disabled={disabled || isUploading}
            onChange={handleChange}
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={disabled || isUploading}
            onClick={() => fileInputRef.current?.click()}
          >
            {isUploading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Uploading…
              </>
            ) : (
              uploadLabel
            )}
          </Button>
          {imageUrl && onRemove && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={disabled || isRemoving}
              onClick={onRemove}
            >
              {isRemoving ? "Removing…" : "Remove"}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
