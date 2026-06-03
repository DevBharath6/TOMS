import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

export default function UserAvatar({ user, className, fallbackClassName }) {
  const initials = user
    ? `${user.firstName?.[0] || ""}${user.lastName?.[0] || ""}`.toUpperCase() || "U"
    : "U";

  return (
    <Avatar className={cn("h-10 w-10", className)}>
      {user?.avatarUrl ? (
        <AvatarImage src={user.avatarUrl} alt={user.firstName || "User"} />
      ) : null}
      <AvatarFallback
        className={cn("bg-primary/10 text-xs font-medium text-primary", fallbackClassName)}
      >
        {initials}
      </AvatarFallback>
    </Avatar>
  );
}
