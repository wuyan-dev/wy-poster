import jwt from 'jsonwebtoken'
import { config } from '../config.js'
import { findUserById } from '../db/index.js'

export function signToken(user) {
  return jwt.sign({ sub: user.id, email: user.email }, config.jwtSecret, { expiresIn: config.jwtExpires })
}

export async function requireAuth(req, res, next) {
  try {
    const h = req.headers.authorization || ''
    const token = h.startsWith('Bearer ') ? h.slice(7) : ''
    if (!token) return res.status(401).json({ error: '未登录：缺少访问令牌' })
    const payload = jwt.verify(token, config.jwtSecret)
    const user = await findUserById(payload.sub)
    if (!user) return res.status(401).json({ error: '用户不存在或令牌已失效' })
    req.user = user
    next()
  } catch (e) {
    return res.status(401).json({ error: '令牌无效或已过期' })
  }
}
