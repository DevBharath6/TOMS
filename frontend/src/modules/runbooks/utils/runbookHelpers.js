export const trainerDisplayName = (trainer) => {
  if (!trainer) return "—";
  if (trainer.fullName) return trainer.fullName;
  const user = trainer?.userId;
  if (user?.firstName) {
    return `${user.firstName} ${user.lastName || ""}`.trim();
  }
  return trainer?.employeeId || "—";
};

export const formatTrainerOption = (trainer) => {
  if (!trainer) return "—";
  const code =
    trainer.employeeId ||
    trainer.trainerCode ||
    (trainer._id ? `TRN-${String(trainer._id).slice(-5).padStart(5, "0")}` : "TRN-00000");
  const name = trainer.fullName || trainerDisplayName(trainer);
  return `${code} - ${name}`;
};

export const isRunbookEditable = (status) => ["draft", "in_review"].includes(status);

/** Curriculum + operational fields */
export const isRunbookCurriculumEditable = (status) => isRunbookEditable(status);

/** Delivery tracking on approved runbooks */
export const isRunbookDeliveryEditable = (status) => status === "approved";

export const canApproveRunbooks = (role) =>
  role === "super_admin" || role === "operations";

export const computeActualHours = (items = []) =>
  Math.round(
    items
      .filter((i) => i.status === "completed")
      .reduce((sum, i) => sum + (Number(i.estimatedDurationHours) || 0), 0) * 100
  ) / 100;

export const computeExpectedHoursFromRows = (rows = []) =>
  Math.round(
    rows.reduce((sum, r) => sum + (Number(r.estimatedDurationHours) || 0), 0) * 100
  ) / 100;

export const getNextVersionLabel = (runbooks = []) => {
  const maxNum = runbooks.reduce((m, rb) => Math.max(m, rb.versionNumber || 0), 0);
  return `v${maxNum + 1}`;
};

export const toDateInputValue = (value) => {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return d.toISOString().slice(0, 10);
};

export const formatCellDisplay = (item, column) => {
  const val = item[column.key];
  if (val === undefined || val === null || val === "") return "—";
  if (column.type === "boolean") return val ? "Yes" : "No";
  if (column.type === "date") {
    return new Date(val).toLocaleDateString("en-IN", {
      timeZone: "Asia/Kolkata",
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }
  return String(val);
};
