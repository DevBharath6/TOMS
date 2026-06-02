import * as calendarService from "./calendar.service.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import * as sessionService from "../sessions/session.service.js";
import { ApiError } from "../../utils/ApiError.js";

export const getEvents = asyncHandler(async (req, res) => {
  let trainerId = req.query.trainerId;

  if (req.user.role === "trainer") {
    const ownTrainerId = await sessionService.getTrainerIdForUser(req.user._id);
    if (!ownTrainerId) {
      throw new ApiError(403, "Trainer profile not found");
    }
    trainerId = ownTrainerId.toString();
  }

  const events = await calendarService.getCalendarEvents({
    ...req.query,
    trainerId,
  });

  res.status(200).json({
    success: true,
    message: "Calendar events retrieved successfully",
    data: { events },
  });
});
