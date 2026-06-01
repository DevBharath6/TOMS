import { Router } from "express";
import mongoose from "mongoose";

const router = Router();

router.get("/", (_req, res) => {
  const dbState = mongoose.connection.readyState;
  const dbStatus =
    dbState === 1 ? "connected" : dbState === 2 ? "connecting" : "disconnected";

  res.status(200).json({
    success: true,
    message: "TOMS API is running",
    data: {
      service: "toms-backend",
      database: dbStatus,
      timestamp: new Date().toISOString(),
    },
  });
});

export default router;
