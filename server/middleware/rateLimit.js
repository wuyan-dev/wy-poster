// 按用户 ID 的分钟级限流（单实例够用；多实例部署时换 Redis 计数）。
const hits = new Map() // userId -> { minute, count }

export function rateLimit(maxPerMinute) {
  return (req, res, next) => {
    const key = req.user?.id || req.ip || 'anonymous'
    const minute = Math.floor(Date.now() / 60000)
    let rec = hits.get(key)
    if (!rec || rec.minute !== minute) rec = { minute, count: 0 }
    rec.count += 1
    hits.set(key, rec)
    if (rec.count > maxPerMinute) {
      res.set('Retry-After', String(60 - (Math.floor(Date.now() / 1000) % 60)))
      return res.status(429).json({ error: `请求过于频繁，每分钟最多 ${maxPerMinute} 次，请稍后再试` })
    }
    res.set('X-RateLimit-Limit', String(maxPerMinute))
    res.set('X-RateLimit-Remaining', String(Math.max(0, maxPerMinute - rec.count)))
    next()
  }
}

export const _resetForTest = () => hits.clear()
