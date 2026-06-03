import { getSessionsForCalendar } from "../sessions/session.service.js";

import { istDateTimeToUtc, utcToIstDateKey } from "../../utils/sessionTime.js";



const statusColors = {

  scheduled: "#3b82f6",

  completed: "#22c55e",

  cancelled: "#ef4444",

  rescheduled: "#f59e0b",

};



const resolveEventBounds = (doc) => {

  const startAt = doc.startAt ? new Date(doc.startAt) : null;

  const endAt = doc.endAt ? new Date(doc.endAt) : null;



  if (

    startAt &&

    endAt &&

    !Number.isNaN(startAt.getTime()) &&

    !Number.isNaN(endAt.getTime())

  ) {

    return { start: startAt, end: endAt };

  }



  const dateKey = utcToIstDateKey(doc.sessionDate);

  const start = istDateTimeToUtc(dateKey, doc.startTime);

  const end = istDateTimeToUtc(dateKey, doc.endTime);



  if (!start || !end) return null;

  return { start, end };

};



export const sessionToCalendarEvent = (session) => {

  const doc = session.toObject ? session.toObject() : session;

  const bounds = resolveEventBounds(doc);



  if (!bounds) return null;



  const programName = doc.programId?.programName || "Session";

  const topic = doc.topicCovered ? ` — ${doc.topicCovered}` : "";

  const trainerNames = [];
  if (doc.trainerId?.userId) {
    trainerNames.push(
      `${doc.trainerId.userId.firstName} ${doc.trainerId.userId.lastName}`.trim()
    );
  }
  for (const st of doc.secondaryTrainerIds || []) {
    if (st?.userId) {
      const name = `${st.userId.firstName} ${st.userId.lastName}`.trim();
      if (name && !trainerNames.includes(name)) trainerNames.push(name);
    }
  }

  return {

    id: doc._id.toString(),

    title: `${programName}${topic}`,

    start: bounds.start.toISOString(),

    end: bounds.end.toISOString(),

    backgroundColor: statusColors[doc.status] || "#6b7280",

    borderColor: statusColors[doc.status] || "#6b7280",

    extendedProps: {

      sessionCode: doc.sessionCode,

      status: doc.status,

      programId: doc.programId?._id?.toString() || doc.programId?.toString(),

      clientId: doc.clientId?._id?.toString() || doc.clientId?.toString(),

      trainerId: doc.trainerId?._id?.toString() || doc.trainerId?.toString(),

      roomId: doc.roomId?._id?.toString() || doc.roomId?.toString(),

      deliveryMode: doc.deliveryMode,

      programName,

      trainerName: trainerNames[0] || "",

      trainerNames,

      roomName: doc.roomId?.roomName,

      meetingLink: doc.meetingLink || "",

      topicCovered: doc.topicCovered || "",

      startTime: doc.startTime,

      endTime: doc.endTime,

    },

  };

};



const leaveTypeColors = {
  casual: "#a855f7",
  sick: "#ec4899",
  earned: "#14b8a6",
  wfh: "#8b5cf6",
  other: "#64748b",
};

export const leaveToCalendarEvent = (leave) => {
  const doc = leave.toObject ? leave.toObject() : leave;
  const from = new Date(doc.fromDate);
  const to = new Date(doc.toDate);
  if (Number.isNaN(from.getTime()) || Number.isNaN(to.getTime())) return null;

  const end = new Date(to);
  end.setUTCDate(end.getUTCDate() + 1);

  const trainer = doc.trainerId;
  const trainerName = trainer?.userId
    ? `${trainer.userId.firstName} ${trainer.userId.lastName}`
    : "Trainer";

  const color = leaveTypeColors[doc.leaveType] || "#64748b";

  return {
    id: `leave-${doc._id}`,
    title: `Leave — ${trainerName} (${doc.leaveType})`,
    start: from.toISOString(),
    end: end.toISOString(),
    allDay: true,
    backgroundColor: color,
    borderColor: color,
    display: "background",
    extendedProps: {
      eventType: "leave",
      leaveId: doc._id.toString(),
      leaveType: doc.leaveType,
      status: doc.status,
      trainerId: trainer?._id?.toString() || trainer?.toString(),
      trainerName,
    },
  };
};

export const getLeaveCalendarEvents = async (query) => {
  const LeaveRequest = (await import("../../models/LeaveRequest.model.js")).default;

  const filter = { status: "approved" };

  if (query.trainerId) {
    filter.trainerId = query.trainerId;
  }

  if (query.from || query.to) {
    filter.$and = [];
    if (query.to) {
      filter.$and.push({ fromDate: { $lte: new Date(`${query.to}T23:59:59.999Z`) } });
    }
    if (query.from) {
      filter.$and.push({ toDate: { $gte: new Date(`${query.from}T00:00:00.000Z`) } });
    }
  }

  const leaves = await LeaveRequest.find(filter)
    .populate({
      path: "trainerId",
      populate: { path: "userId", select: "firstName lastName" },
    })
    .lean();

  return leaves.map(leaveToCalendarEvent).filter(Boolean);
};

export const getCalendarEvents = async (query) => {
  const layer = query.layer || "sessions";

  if (layer === "leaves") {
    return getLeaveCalendarEvents(query);
  }

  const sessions = await getSessionsForCalendar({

    programId: query.programId,

    trainerId: query.trainerId,

    roomId: query.roomId,

    clientId: query.clientId,

    status: query.status,

    from: query.from,

    to: query.to,

  });



  const sessionEvents = sessions.map(sessionToCalendarEvent).filter(Boolean);

  if (layer === "both") {
    const leaveEvents = await getLeaveCalendarEvents(query);
    return [...sessionEvents, ...leaveEvents];
  }

  return sessionEvents;
};

