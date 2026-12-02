/**
 * Wraps an async route handler so thrown errors reach the global error middleware
 * without needing try/catch in every controller.
 *
 * Usage: router.post('/', asyncHandler(async (req, res) => { ... }))
 */
export const asyncHandler = (fn) => (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
};