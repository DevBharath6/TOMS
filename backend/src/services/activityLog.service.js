import ActivityLog, {
  ACTIVITY_ACTIONS,
  ACTIVITY_ENTITY_TYPES,
} from "../models/ActivityLog.model.js";

export { ACTIVITY_ACTIONS, ACTIVITY_ENTITY_TYPES };

/**
 * Record a lifecycle action for audit.
 */
export const logActivity = async ({
  action,
  entityType,
  entityId,
  actorId,
  metadata = {},
}) => {
  if (!ACTIVITY_ACTIONS.includes(action)) {
    throw new Error(`Invalid activity action: ${action}`);
  }
  if (!ACTIVITY_ENTITY_TYPES.includes(entityType)) {
    throw new Error(`Invalid activity entity type: ${entityType}`);
  }

  return ActivityLog.create({
    action,
    entityType,
    entityId,
    actorId,
    metadata,
  });
};

export const getActivityLogsForEntity = async (entityType, entityId, { limit = 50 } = {}) => {
  return ActivityLog.find({ entityType, entityId })
    .sort({ createdAt: -1 })
    .limit(limit)
    .populate("actorId", "firstName lastName email")
    .lean();
};
