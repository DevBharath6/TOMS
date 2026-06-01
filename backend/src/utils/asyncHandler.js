/**
 * Async route wrapper — Sprint 1 placeholder.
 */
export const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};
