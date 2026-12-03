function createSecurityRateLimit({ now = Date.now, max = 5, windowMs = 15 * 60 * 1000, capacity = 10000 } = {}) {
  const attempts = new Map();
  return userId => {
    const time = now();
    for (const [id, attempt] of attempts) if (attempt.expires <= time) attempts.delete(id);
    const current = attempts.get(userId);
    if (current?.count >= max || (!current && attempts.size >= capacity)) {
      return Math.max(1, Math.ceil(((current?.expires || time + windowMs) - time) / 1000));
    }
    if (current) current.count += 1;
    else attempts.set(userId, { count: 1, expires: time + windowMs });
    return 0;
  };
}

module.exports = { createSecurityRateLimit };
