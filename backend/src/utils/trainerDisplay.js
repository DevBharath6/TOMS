export const formatTrainerName = (trainer) => {
  if (!trainer) return "";
  const user = trainer.userId;
  if (user?.firstName) return `${user.firstName} ${user.lastName || ""}`.trim();
  return trainer.employeeId || "Trainer";
};
