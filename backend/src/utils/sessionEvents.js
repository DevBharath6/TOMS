/**
 * Session lifecycle events — notification hooks (no-op in Sprint 4).
 */

export const SESSION_EVENTS = {
  CREATED: "SESSION_CREATED",
  COMPLETED: "SESSION_COMPLETED",
  CANCELLED: "SESSION_CANCELLED",
  RESCHEDULED: "SESSION_RESCHEDULED",
};

/**
 * @param {string} type - SESSION_EVENTS value
 * @param {object} payload - { sessionId, programId, trainerId, roomId, actorId, metadata }
 */
export const emitSessionEvent = (type, payload) => {
  if (process.env.NODE_ENV === "development") {
    console.debug(`[session-event] ${type}`, payload?.sessionId ?? payload);
  }
};
