import { useState } from "react";
import { Link } from "react-router-dom";
import { Eye, MoreHorizontal, Pencil, Plus, Trash2 } from "lucide-react";
import PageContainer from "@/components/common/PageContainer";
import EmptyState from "@/components/common/EmptyState";
import ErrorState from "@/components/common/ErrorState";
import PermissionGuard from "@/components/common/PermissionGuard";
import { ListPageSkeleton } from "@/components/common/PageSkeleton";
import TableToolbar from "@/components/tables/TableToolbar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ROUTES } from "@/constants/routes";
import { PERMISSIONS } from "@/constants/rbac";
import {
  advertisementStatuses,
  advertisementTypes,
  advertisementStatusLabels,
  advertisementTypeLabels,
  displayAreaLabels,
  formatAdvertisementDates,
} from "@/modules/advertisements/constants/advertisementLabels";
import {
  useAdvertisements,
  useDeleteAdvertisement,
} from "@/modules/advertisements/hooks/useAdvertisements";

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

export default function AdvertisementsListPage() {
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [advertisementType, setAdvertisementType] = useState("");

  const filters = { page, limit: 10, search, status, advertisementType };
  const { data, isLoading, isError, error, refetch } = useAdvertisements(filters);
  const deleteMutation = useDeleteAdvertisement();

  const advertisements = data?.advertisements ?? [];
  const pagination = data?.pagination;

  const handleDelete = (ad) => {
    if (!window.confirm(`Delete advertisement "${ad.title}"? This cannot be undone.`)) {
      return;
    }
    deleteMutation.mutate(ad._id);
  };

  return (
    <PageContainer
      title="Advertisements"
      description="Manage portal banners, announcements, and promotional content"
      actions={
        <PermissionGuard permission={PERMISSIONS.ADVERTISEMENTS_CREATE}>
          <Button asChild>
            <Link to={ROUTES.ADVERTISEMENT_CREATE}>
              <Plus className="h-4 w-4" />
              Create advertisement
            </Link>
          </Button>
        </PermissionGuard>
      }
    >
      <TableToolbar
        searchValue={searchInput}
        onSearchChange={setSearchInput}
        onSearchSubmit={() => {
          setPage(1);
          setSearch(searchInput.trim());
        }}
        searchPlaceholder="Search advertisements…"
        filters={
          <>
            <Select
              value={status || "all"}
              onValueChange={(value) => {
                setPage(1);
                setStatus(value === "all" ? "" : value);
              }}
            >
              <SelectTrigger className="w-full sm:w-[160px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                {advertisementStatuses.map((s) => (
                  <SelectItem key={s} value={s}>
                    {advertisementStatusLabels[s]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select
              value={advertisementType || "all"}
              onValueChange={(value) => {
                setPage(1);
                setAdvertisementType(value === "all" ? "" : value);
              }}
            >
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All types</SelectItem>
                {advertisementTypes.map((type) => (
                  <SelectItem key={type} value={type}>
                    {advertisementTypeLabels[type]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </>
        }
      />

      {isLoading ? (
        <ListPageSkeleton />
      ) : isError ? (
        <ErrorState message={error?.message} onRetry={() => refetch()} />
      ) : advertisements.length === 0 ? (
        <EmptyState
          title="No advertisements found"
          description="Create content for the student portal homepage and announcement areas."
          action={
            <PermissionGuard permission={PERMISSIONS.ADVERTISEMENTS_CREATE}>
              <Button asChild>
                <Link to={ROUTES.ADVERTISEMENT_CREATE}>Create advertisement</Link>
              </Button>
            </PermissionGuard>
          }
        />
      ) : (
        <>
          <div className="rounded-lg border bg-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Title</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Display area</TableHead>
                  <TableHead>Schedule</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="w-[70px] text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {advertisements.map((ad) => (
                  <TableRow key={ad._id}>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-medium">{ad.title}</span>
                        {ad.subtitle && (
                          <span className="text-xs text-muted-foreground">{ad.subtitle}</span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>{advertisementTypeLabels[ad.advertisementType] || ad.advertisementType}</TableCell>
                    <TableCell>{displayAreaLabels[ad.displayArea] || ad.displayArea || "—"}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {formatAdvertisementDates(ad.startDate, ad.endDate)}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={ad.status} />
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <MoreHorizontal className="h-4 w-4" />
                            <span className="sr-only">Actions</span>
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem asChild>
                            <Link to={ROUTES.ADVERTISEMENT_DETAIL.replace(":id", ad._id)}>
                              <Eye className="mr-2 h-4 w-4" />
                              View details
                            </Link>
                          </DropdownMenuItem>
                          <PermissionGuard permission={PERMISSIONS.ADVERTISEMENTS_EDIT}>
                            <DropdownMenuItem asChild>
                              <Link to={ROUTES.ADVERTISEMENT_EDIT.replace(":id", ad._id)}>
                                <Pencil className="mr-2 h-4 w-4" />
                                Edit
                              </Link>
                            </DropdownMenuItem>
                          </PermissionGuard>
                          <PermissionGuard permission={PERMISSIONS.ADVERTISEMENTS_DELETE}>
                            <DropdownMenuItem
                              className="text-destructive focus:text-destructive"
                              onClick={() => handleDelete(ad)}
                              disabled={deleteMutation.isPending}
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              Delete
                            </DropdownMenuItem>
                          </PermissionGuard>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {pagination && pagination.totalPages > 1 && (
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                Page {pagination.page} of {pagination.totalPages} ({pagination.total} items)
              </p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= pagination.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </>
      )}
    </PageContainer>
  );
}
