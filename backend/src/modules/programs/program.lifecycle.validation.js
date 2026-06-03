export const validateLifecycleBody = (req, _res, next) => {
  if (req.body.reason !== undefined && typeof req.body.reason !== "string") {
    req.body.reason = "";
  }
  if (req.body.confirmFutureSessions !== undefined) {
    req.body.confirmFutureSessions = Boolean(req.body.confirmFutureSessions);
  }
  next();
};
