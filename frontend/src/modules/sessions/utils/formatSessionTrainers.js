export function formatTrainerName(trainer) {
  if (!trainer) return "";
  const user = trainer.userId;
  if (user?.firstName) {
    return `${user.firstName} ${user.lastName || ""}`.trim();
  }
  return trainer.employeeId || "Trainer";
}

export function formatSessionTrainers(session) {
  const primary = session?.trainerId;
  const secondaries = session?.secondaryTrainerIds || [];
  const names = [formatTrainerName(primary), ...secondaries.map(formatTrainerName)].filter(
    Boolean
  );
  return names;
}
