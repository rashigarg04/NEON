const aiHits = new Map();
const WINDOW_MS = 15 * 60 * 1000;
const MAX_AI_REQUESTS = 30;

export function aiRateLimit(req, res, next) {
  const key = req.user?._id ? `user:${req.user._id}` : `ip:${req.ip || 'unknown'}`;
  const now = Date.now();
  let entry = aiHits.get(key);

  if (!entry || entry.resetAt < now) {
    entry = { count: 0, resetAt: now + WINDOW_MS };
  }
  entry.count += 1;
  aiHits.set(key, entry);

  if (entry.count > MAX_AI_REQUESTS) {
    res.setHeader(
      'Retry-After',
      String(Math.ceil((entry.resetAt - now) / 1000))
    );
    return res.status(429).json({
      success: false,
      message: 'AI request limit reached. Please wait a few minutes.',
    });
  }
  return next();
}
