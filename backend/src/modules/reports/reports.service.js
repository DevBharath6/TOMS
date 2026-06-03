import Program from "../../models/Program.model.js";
import Session from "../../models/Session.model.js";
import Trainer from "../../models/Trainer.model.js";
import Room from "../../models/Room.model.js";
import Runbook from "../../models/Runbook.model.js";
import LeaveRequest from "../../models/LeaveRequest.model.js";
import { enrichProgramMetrics, normalizeProgramStatus } from "../../utils/programHealth.js";

const ACTIVE_STATUSES = new Set(["active", "on_hold", "planned", "in_progress", "draft"]);
const BOOKED_SESSION_STATUSES = ["scheduled", "completed", "rescheduled"];

/** Rough monthly capacity per room (8h × 22 working days). */
const DEFAULT_AVAILABLE_HOURS_PER_ROOM = 176;

export const getTrainerUtilization = async () => {
  const trainers = await Trainer.find()
    .populate("userId", "firstName lastName email isActive")
    .lean();

  const sessionAgg = await Session.aggregate([
    {
      $match: {
        status: { $in: BOOKED_SESSION_STATUSES },
      },
    },
    {
      $group: {
        _id: "$trainerId",
        totalSessions: { $sum: 1 },
        completedSessions: {
          $sum: { $cond: [{ $eq: ["$status", "completed"] }, 1, 0] },
        },
        scheduledSessions: {
          $sum: { $cond: [{ $eq: ["$status", "scheduled"] }, 1, 0] },
        },
        deliveredHours: {
          $sum: {
            $cond: [{ $eq: ["$status", "completed"] }, "$durationHours", 0],
          },
        },
        assignedHours: {
          $sum: {
            $cond: [
              { $in: ["$status", ["scheduled", "rescheduled"]] },
              "$durationHours",
              0,
            ],
          },
        },
      },
    },
  ]);

  const byTrainer = Object.fromEntries(sessionAgg.map((r) => [r._id?.toString(), r]));

  return trainers.map((trainer) => {
    const stats = byTrainer[trainer._id.toString()] || {
      totalSessions: 0,
      completedSessions: 0,
      scheduledSessions: 0,
      deliveredHours: 0,
      assignedHours: 0,
    };
    const name = trainer.userId
      ? `${trainer.userId.firstName} ${trainer.userId.lastName}`
      : "Unknown";

    return {
      trainerId: trainer._id,
      trainerName: name,
      availabilityStatus: trainer.availabilityStatus,
      totalSessions: stats.totalSessions,
      completedSessions: stats.completedSessions,
      scheduledSessions: stats.scheduledSessions,
      deliveredHours: Math.round((stats.deliveredHours ?? 0) * 10) / 10,
      assignedHours: Math.round((stats.assignedHours ?? 0) * 10) / 10,
      utilizationPercent:
        stats.totalSessions > 0
          ? Math.round((stats.completedSessions / stats.totalSessions) * 100)
          : 0,
    };
  });
};

export const getProgramsSummary = async () => {
  const programs = await Program.find()
    .select("status programHealth progressPercentage expectedProgress")
    .lean();

  let active = 0;
  let completed = 0;
  let delayed = 0;
  let totalProgress = 0;

  for (const raw of programs) {
    const doc = enrichProgramMetrics({
      ...raw,
      status: normalizeProgramStatus(raw.status),
    });
    const status = doc.status;
    if (status === "completed") completed += 1;
    else if (ACTIVE_STATUSES.has(status)) active += 1;
    if (doc.programHealth === "delayed") delayed += 1;
    totalProgress += doc.progressPercentage ?? 0;
  }

  const total = programs.length;
  return {
    total,
    active,
    completed,
    delayed,
    averageProgressPercent: total > 0 ? Math.round(totalProgress / total) : 0,
  };
};

export const getProgramHealthReport = async () => {
  const programs = await Program.find()
    .select(
      "programCode programName status programHealth progressPercentage expectedProgress clientId"
    )
    .populate("clientId", "clientName")
    .lean();

  return programs.map((p) => {
    const doc = enrichProgramMetrics({
      ...p,
      status: normalizeProgramStatus(p.status),
    });
    return {
      programId: doc._id,
      programCode: doc.programCode,
      programName: doc.programName,
      clientName: doc.clientId?.clientName || "—",
      status: doc.status,
      programHealth: doc.programHealth,
      progressPercent: doc.progressPercentage ?? 0,
      expectedProgress: doc.expectedProgress ?? 0,
      variance: (doc.progressPercentage ?? 0) - (doc.expectedProgress ?? 0),
    };
  });
};

export const getSessionDeliveryMetrics = async () => {
  const [byStatus, totals] = await Promise.all([
    Session.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
    Session.aggregate([
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          completed: {
            $sum: { $cond: [{ $eq: ["$status", "completed"] }, 1, 0] },
          },
          cancelled: {
            $sum: { $cond: [{ $eq: ["$status", "cancelled"] }, 1, 0] },
          },
          rescheduled: {
            $sum: { $cond: [{ $eq: ["$status", "rescheduled"] }, 1, 0] },
          },
        },
      },
    ]),
  ]);

  const summary = totals[0] || { total: 0, completed: 0, cancelled: 0, rescheduled: 0 };

  return {
    byStatus: Object.fromEntries(byStatus.map((r) => [r._id, r.count])),
    total: summary.total,
    completed: summary.completed,
    cancelled: summary.cancelled,
    rescheduled: summary.rescheduled,
    completionRate:
      summary.total > 0 ? Math.round((summary.completed / summary.total) * 100) : 0,
    cancellationRate:
      summary.total > 0 ? Math.round((summary.cancelled / summary.total) * 100) : 0,
  };
};

export const getLeaveStatistics = async () => {
  const [byStatus, byType, pendingCount] = await Promise.all([
    LeaveRequest.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
    LeaveRequest.aggregate([{ $group: { _id: "$leaveType", count: { $sum: 1 } } }]),
    LeaveRequest.countDocuments({ status: "pending" }),
  ]);

  const approved = byStatus.find((s) => s._id === "approved")?.count ?? 0;
  const rejected = byStatus.find((s) => s._id === "rejected")?.count ?? 0;
  const total = byStatus.reduce((sum, s) => sum + s.count, 0);

  return {
    total,
    pending: pendingCount,
    approved,
    rejected,
    byStatus: Object.fromEntries(byStatus.map((r) => [r._id, r.count])),
    byType: Object.fromEntries(byType.map((r) => [r._id, r.count])),
    approvalRate: approved + rejected > 0 ? Math.round((approved / (approved + rejected)) * 100) : 0,
  };
};

export const getProgramsReport = async () => ({
  summary: await getProgramsSummary(),
  programs: await getProgramHealthReport(),
});

export const getTrainersReport = async () => getTrainerUtilization();

export const getRoomsReport = async () => {
  const [rooms, sessionAgg] = await Promise.all([
    Room.find({ status: "available" }).select("roomCode roomName roomType capacity").lean(),
    Session.aggregate([
      {
        $match: {
          roomId: { $ne: null },
          status: { $in: BOOKED_SESSION_STATUSES },
        },
      },
      {
        $group: {
          _id: "$roomId",
          bookedHours: { $sum: "$durationHours" },
          sessionCount: { $sum: 1 },
        },
      },
    ]),
  ]);

  const byRoom = Object.fromEntries(
    sessionAgg.map((r) => [r._id?.toString(), r])
  );

  const rows = rooms.map((room) => {
    const stats = byRoom[room._id.toString()] || { bookedHours: 0, sessionCount: 0 };
    const availableHours = DEFAULT_AVAILABLE_HOURS_PER_ROOM;
    const bookedHours = Math.round(stats.bookedHours * 10) / 10;
    const occupancyPercent =
      availableHours > 0
        ? Math.min(100, Math.round((bookedHours / availableHours) * 100))
        : 0;

    return {
      roomId: room._id,
      roomCode: room.roomCode,
      roomName: room.roomName,
      roomType: room.roomType,
      capacity: room.capacity,
      sessionCount: stats.sessionCount,
      bookedHours,
      availableHours,
      occupancyPercent,
    };
  });

  const totalBooked = rows.reduce((sum, r) => sum + r.bookedHours, 0);
  const totalAvailable = rows.length * DEFAULT_AVAILABLE_HOURS_PER_ROOM;

  return {
    summary: {
      roomCount: rows.length,
      totalBookedHours: Math.round(totalBooked * 10) / 10,
      totalAvailableHours: totalAvailable,
      averageOccupancyPercent:
        totalAvailable > 0
          ? Math.min(100, Math.round((totalBooked / totalAvailable) * 100))
          : 0,
    },
    rooms: rows,
  };
};

export const getRunbooksReport = async () => {
  const runbooks = await Runbook.find({
    status: { $in: ["approved", "in_review", "draft"] },
  })
    .select("programCode version status analytics")
    .lean();

  let totalTopics = 0;
  let completedTopics = 0;
  let coverageSum = 0;

  for (const rb of runbooks) {
    const a = rb.analytics || {};
    totalTopics += a.totalTopics ?? 0;
    completedTopics += a.completedTopics ?? 0;
    coverageSum += a.coveragePercentage ?? 0;
  }

  const count = runbooks.length;

  return {
    summary: {
      runbookCount: count,
      totalTopics,
      completedTopics,
      averageCoveragePercent: count > 0 ? Math.round(coverageSum / count) : 0,
      coveragePercent:
        totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0,
    },
    runbooks: runbooks.map((rb) => ({
      runbookId: rb._id,
      programCode: rb.programCode,
      version: rb.version,
      status: rb.status,
      totalTopics: rb.analytics?.totalTopics ?? 0,
      completedTopics: rb.analytics?.completedTopics ?? 0,
      coveragePercent: rb.analytics?.coveragePercentage ?? 0,
    })),
  };
};
