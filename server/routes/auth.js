import { Router } from 'express'
import bcrypt from 'bcryptjs'
import { createUser, findUserByEmail, updateUserProfile } from '../db/index.js'
import { signToken, requireAuth } from '../middleware/auth.js'

const router = Router()
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const DATA_IMG = /^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/
const MAX_AVATAR_CHARS = 300000   // ≈220KB，前端已压到 160×160 JPEG

// 只把可公开的字段返回给浏览器，密码哈希永远不出服务端
const publicUser = u => ({
  id: u.id,
  email: u.email,
  display_name: u.display_name || '',
  avatar_data: u.avatar_data || ''
})

function checkName(raw) {
  const s = String(raw ?? '').trim().replace(/[\u0000-\u001f\u007f]/g, '')
  if (s.length > 24) return { error: '昵称最多 24 个字' }
  return { value: s }
}

function checkAvatar(raw) {
  const s = String(raw ?? '')
  if (s === '') return { value: '' }              // 空串 = 移除头像
  if (s.length > MAX_AVATAR_CHARS) return { error: '头像图片太大，请换一张小于 200KB 的图片' }
  if (!DATA_IMG.test(s)) return { error: '头像格式不支持，请上传 PNG / JPG / WebP / GIF 图片' }
  return { value: s }
}

router.post('/register', async (req, res) => {
  try {
    const email = String(req.body?.email || '').trim().toLowerCase()
    const password = String(req.body?.password || '')
    const name = checkName(req.body?.display_name)
    if (name.error) return res.status(400).json({ error: name.error })
    if (!EMAIL.test(email)) return res.status(400).json({ error: '邮箱格式不正确' })
    if (password.length < 8) return res.status(400).json({ error: '密码至少 8 位' })
    const exists = await findUserByEmail(email)
    if (exists) return res.status(409).json({ error: '该邮箱已注册' })
    const password_hash = await bcrypt.hash(password, 12)
    const user = await createUser({ email, password_hash, display_name: name.value })
    if (!user) return res.status(409).json({ error: '该邮箱已注册' })
    res.status(201).json({ token: signToken(user), user: publicUser(user) })
  } catch (e) {
    res.status(500).json({ error: '注册失败：' + e.message })
  }
})

router.post('/login', async (req, res) => {
  try {
    const email = String(req.body?.email || '').trim().toLowerCase()
    const password = String(req.body?.password || '')
    const user = await findUserByEmail(email)
    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).json({ error: '邮箱或密码错误' })
    }
    res.json({ token: signToken(user), user: publicUser(user) })
  } catch (e) {
    res.status(500).json({ error: '登录失败：' + e.message })
  }
})

router.get('/me', requireAuth, (req, res) => {
  res.json({ user: publicUser(req.user) })
})

// 设置昵称 / 头像。PATCH：只更新本次提交的字段，未提交的保持原值。
router.patch('/profile', requireAuth, async (req, res) => {
  try {
    const body = req.body || {}
    const hasName = Object.prototype.hasOwnProperty.call(body, 'display_name')
    const hasAvatar = Object.prototype.hasOwnProperty.call(body, 'avatar_data')
    if (!hasName && !hasAvatar) return res.status(400).json({ error: '没有要修改的内容' })

    const name = hasName ? checkName(body.display_name) : { value: req.user.display_name || '' }
    if (name.error) return res.status(400).json({ error: name.error })
    const avatar = hasAvatar ? checkAvatar(body.avatar_data) : { value: req.user.avatar_data || '' }
    if (avatar.error) return res.status(400).json({ error: avatar.error })

    const user = await updateUserProfile(req.user.id, {
      display_name: name.value,
      avatar_data: avatar.value
    })
    if (!user) return res.status(404).json({ error: '用户不存在' })
    res.json({ user: publicUser(user) })
  } catch (e) {
    res.status(500).json({ error: '保存资料失败：' + e.message })
  }
})

export default router
