import { useEffect, useState } from "react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Loader2, Lock, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { CURRICULUM_FIELD_KEYS } from "@/modules/runbooks/constants/runbookFieldCategories";
import RunbookItemCell from "@/modules/runbooks/components/RunbookItemCell";
import RunbookItemDrawer from "@/modules/runbooks/components/RunbookItemDrawer";
import RunbookItemMobileCard from "@/modules/runbooks/components/RunbookItemMobileCard";
import RunbookItemsToolbar from "@/modules/runbooks/components/RunbookItemsToolbar";
import { useRunbookColumnVisibility } from "@/modules/runbooks/hooks/useRunbookColumnVisibility";
import { useRunbookItemsFilters } from "@/modules/runbooks/hooks/useRunbookItemsFilters";
import {
  useAddRunbookItem,
  useDeleteRunbookItem,
  useReorderRunbookItems,
  useUpdateRunbookItem,
} from "@/modules/runbooks/hooks/useRunbooks";

function SortableTableRow({
  item,
  canReorder,
  visibleColumns,
  curriculumEditable,
  deliveryEditable,
  onSaveField,
  onOpenDrawer,
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: item._id, disabled: !canReorder });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.6 : 1,
  };

  return (
    <TableRow
      ref={setNodeRef}
      style={style}
      className="cursor-pointer hover:bg-muted/40"
      onClick={() => onOpenDrawer(item)}
    >
      <TableCell className="w-10 bg-background" onClick={(e) => e.stopPropagation()}>
        {canReorder ? (
          <button
            type="button"
            className="cursor-grab touch-none text-muted-foreground"
            {...attributes}
            {...listeners}
            aria-label="Drag to reorder"
          >
            <GripVertical className="h-4 w-4" />
          </button>
        ) : (
          <span className="text-xs text-muted-foreground">{item.rowNumber}</span>
        )}
      </TableCell>
      {visibleColumns.map((col) => (
        <TableCell
          key={col.key}
          className={`max-w-[220px] ${col.sticky ? "sticky left-10 z-[1] bg-background shadow-[2px_0_4px_-2px_rgba(0,0,0,0.08)]" : ""}`}
          style={{ minWidth: col.minWidth }}
          onClick={(e) => e.stopPropagation()}
        >
          <RunbookItemCell
            item={item}
            column={col}
            curriculumEditable={curriculumEditable}
            deliveryEditable={deliveryEditable}
            onSave={(payload) => onSaveField(item._id, payload)}
          />
        </TableCell>
      ))}
    </TableRow>
  );
}

function SortableMobileCard({
  item,
  canReorder,
  curriculumEditable,
  deliveryEditable,
  onOpenDrawer,
}) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({
    id: item._id,
    disabled: !canReorder,
  });

  return (
    <div ref={setNodeRef} style={{ transform: CSS.Transform.toString(transform), transition }}>
      <RunbookItemMobileCard
        item={item}
        editable={curriculumEditable || deliveryEditable}
        dragHandle={canReorder ? { ...attributes, ...listeners } : null}
        onOpen={() => onOpenDrawer(item)}
      />
    </div>
  );
}

function ItemsTable({
  displayItems,
  displayIds,
  visibleColumns,
  canReorder,
  curriculumEditable,
  deliveryEditable,
  onSaveField,
  onOpenDrawer,
}) {
  return (
    <div className="relative overflow-x-auto rounded-lg border bg-card shadow-sm">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/40 hover:bg-muted/40">
            <TableHead className="sticky left-0 z-[2] w-10 bg-muted/40">#</TableHead>
            {visibleColumns.map((col) => (
              <TableHead
                key={col.key}
                style={{ minWidth: col.minWidth }}
                className={
                  col.sticky
                    ? "sticky left-10 z-[2] bg-muted/40 whitespace-nowrap text-xs"
                    : "whitespace-nowrap text-xs"
                }
              >
                {col.label}
                {CURRICULUM_FIELD_KEYS.has(col.key) && !curriculumEditable && (
                  <Lock className="ml-1 inline h-3 w-3 text-muted-foreground" />
                )}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          <SortableContext items={displayIds} strategy={verticalListSortingStrategy}>
            {displayItems.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={visibleColumns.length + 1}
                  className="py-12 text-center text-muted-foreground"
                >
                  No items match your filters.
                </TableCell>
              </TableRow>
            ) : (
              displayItems.map((item) => (
                <SortableTableRow
                  key={item._id}
                  item={item}
                  canReorder={canReorder}
                  visibleColumns={visibleColumns}
                  curriculumEditable={curriculumEditable}
                  deliveryEditable={deliveryEditable}
                  onSaveField={onSaveField}
                  onOpenDrawer={onOpenDrawer}
                />
              ))
            )}
          </SortableContext>
        </TableBody>
      </Table>
    </div>
  );
}

export default function RunbookItemsEditor({
  runbookId,
  items: initialItems,
  runbookStatus,
  curriculumEditable,
  deliveryEditable,
  addRowTrigger,
}) {
  const isApproved = runbookStatus === "approved";
  const [viewTab, setViewTab] = useState(isApproved ? "delivery" : "curriculum");
  const [items, setItems] = useState(initialItems);
  const [drawerItem, setDrawerItem] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [newTopicUid, setNewTopicUid] = useState("");
  const [newTopic, setNewTopic] = useState("");
  const [newHours, setNewHours] = useState("2");
  const [showAddRow, setShowAddRow] = useState(false);

  const filters = useRunbookItemsFilters(items);
  const { visibleColumns, visibleKeys, toggleColumn, resetColumns } = useRunbookColumnVisibility();

  const updateMutation = useUpdateRunbookItem(runbookId);
  const deleteMutation = useDeleteRunbookItem(runbookId);
  const addMutation = useAddRunbookItem(runbookId);
  const reorderMutation = useReorderRunbookItems(runbookId);

  const canReorder = curriculumEditable && !filters.hasActiveFilters;

  useEffect(() => {
    setItems(initialItems);
  }, [initialItems]);

  useEffect(() => {
    if (addRowTrigger > 0) setShowAddRow(true);
  }, [addRowTrigger]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const displayItems = filters.filteredItems;
  const displayIds = displayItems.map((i) => i._id);

  const handleDragEnd = async (event) => {
    const { active, over } = event;
    if (!over || active.id === over.id || !canReorder) return;

    const oldIndex = items.findIndex((i) => i._id === active.id);
    const newIndex = items.findIndex((i) => i._id === over.id);
    const reordered = arrayMove(items, oldIndex, newIndex);
    setItems(reordered);

    try {
      await reorderMutation.mutateAsync({
        runbookId,
        orderedIds: reordered.map((i) => i._id),
      });
    } catch {
      setItems(initialItems);
    }
  };

  const handleSaveField = (itemId, payload) => {
    updateMutation.mutate({ runbookId, itemId, payload });
  };

  const handleDelete = (itemId) => {
    if (!window.confirm("Delete this runbook item?")) return;
    deleteMutation.mutate({ runbookId, itemId });
    setDrawerOpen(false);
  };

  const handleAdd = () => {
    addMutation.mutate({
      runbookId,
      payload: {
        topicUid: newTopicUid.trim(),
        topic: newTopic.trim(),
        estimatedDurationHours: Number(newHours),
      },
    });
    setNewTopicUid("");
    setNewTopic("");
    setNewHours("2");
    setShowAddRow(false);
  };

  const openDrawer = (item) => {
    setDrawerItem(item);
    setDrawerOpen(true);
  };

  const busy =
    updateMutation.isPending ||
    deleteMutation.isPending ||
    addMutation.isPending ||
    reorderMutation.isPending;

  const tableBlock = (
    <ItemsTable
      displayItems={displayItems}
      displayIds={displayIds}
      visibleColumns={visibleColumns}
      canReorder={canReorder}
      curriculumEditable={curriculumEditable}
      deliveryEditable={deliveryEditable}
      onSaveField={handleSaveField}
      onOpenDrawer={openDrawer}
    />
  );

  return (
    <div className="space-y-4">
      {busy && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          Saving changes…
        </div>
      )}

      {isApproved && (
        <p className="rounded-md border border-blue-200 bg-blue-50 px-3 py-2 text-sm text-blue-900 dark:border-blue-900 dark:bg-blue-950/40 dark:text-blue-100">
          Curriculum is locked on this approved version. Update delivery fields here or complete
          linked sessions to auto-sync status and dates.
        </p>
      )}

      {canReorder === false && curriculumEditable && filters.hasActiveFilters && (
        <p className="text-xs text-amber-700 dark:text-amber-400">
          Clear filters to reorder rows by drag and drop.
        </p>
      )}

      <RunbookItemsToolbar
        filters={filters}
        visibleKeys={visibleKeys}
        onToggleColumn={toggleColumn}
        onResetColumns={resetColumns}
        totalCount={items.length}
        filteredCount={displayItems.length}
      />

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        {isApproved ? (
          <Tabs value={viewTab} onValueChange={setViewTab}>
            <TabsList>
              <TabsTrigger value="delivery">Delivery tracking</TabsTrigger>
              <TabsTrigger value="curriculum">Curriculum (read-only)</TabsTrigger>
            </TabsList>
            <TabsContent value="delivery" className="mt-4">
              <div className="hidden lg:block">{tableBlock}</div>
            </TabsContent>
            <TabsContent value="curriculum" className="mt-4">
              <div className="hidden lg:block">{tableBlock}</div>
            </TabsContent>
          </Tabs>
        ) : (
          <div className="hidden lg:block">{tableBlock}</div>
        )}

        <div className="space-y-2 lg:hidden">
          <SortableContext items={displayIds} strategy={verticalListSortingStrategy}>
            {displayItems.map((item) => (
              <SortableMobileCard
                key={item._id}
                item={item}
                canReorder={canReorder}
                curriculumEditable={curriculumEditable}
                deliveryEditable={deliveryEditable}
                onOpenDrawer={openDrawer}
              />
            ))}
          </SortableContext>
        </div>
      </DndContext>

      {curriculumEditable && (showAddRow || displayItems.length === 0) && (
        <div className="flex flex-wrap items-end gap-2 rounded-lg border border-dashed bg-muted/20 p-4">
          <div className="space-y-1">
            <label className="text-xs font-medium">Topic UID</label>
            <Input
              className="h-9 w-32 font-mono text-xs"
              value={newTopicUid}
              onChange={(e) => setNewTopicUid(e.target.value)}
              placeholder="JV.1.1"
            />
          </div>
          <div className="min-w-[180px] flex-1 space-y-1">
            <label className="text-xs font-medium">Topic</label>
            <Input
              className="h-9 text-sm"
              value={newTopic}
              onChange={(e) => setNewTopic(e.target.value)}
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium">Hours</label>
            <Input
              type="number"
              className="h-9 w-20"
              value={newHours}
              onChange={(e) => setNewHours(e.target.value)}
            />
          </div>
          <Button
            disabled={!newTopicUid.trim() || !newTopic.trim() || addMutation.isPending}
            onClick={handleAdd}
          >
            <Plus className="mr-2 h-4 w-4" />
            Add row
          </Button>
        </div>
      )}

      <RunbookItemDrawer
        item={drawerItem}
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        curriculumEditable={curriculumEditable}
        deliveryEditable={deliveryEditable}
        onSave={(payload) => drawerItem && handleSaveField(drawerItem._id, payload)}
        onDelete={handleDelete}
      />
    </div>
  );
}
