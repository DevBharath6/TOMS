import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { communityLinkFields } from "@/modules/programs/constants/programLabels";

export default function ProgramCommunityLinksFields({ control, isLoading }) {
  return (
    <Card className="border-border/60">
      <CardHeader>
        <CardTitle className="text-base">Community links</CardTitle>
        <CardDescription>
          Optional invite links for students (shown on program overview; used by the student portal
          later)
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {communityLinkFields.map(({ key, label, placeholder, hint }) => (
          <FormField
            key={key}
            control={control}
            name={`communityLinks.${key}`}
            render={({ field }) => (
              <FormItem>
                <FormLabel>{label}</FormLabel>
                <FormControl>
                  <Input
                    type="url"
                    placeholder={placeholder}
                    disabled={isLoading}
                    {...field}
                    value={field.value ?? ""}
                  />
                </FormControl>
                <FormDescription>{hint}</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
        ))}
      </CardContent>
    </Card>
  );
}
