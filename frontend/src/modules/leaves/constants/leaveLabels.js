export const leaveTypes = ["casual", "sick", "emergency", "vacation", "wfh"];

export const leaveTypeLabels = {
  casual: "Casual",
  sick: "Sick",
  emergency: "Emergency",
  vacation: "Vacation",
  wfh: "WFH",
};

export const leaveStatuses = ["pending", "approved", "rejected"];

export const leaveStatusLabels = {
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
};

export const leaveStatusVariants = {
  pending: "warning",
  approved: "success",
  rejected: "destructive",
};

export const formatLeaveDate = (date) => {
  if (!date) return "—";
  return new Date(date).toLocaleDateString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};
