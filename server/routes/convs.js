import { Router } from 'express'
import { requireAuth } from '../middleware/auth.js'
import { saveConversation, listConversations, getConversation, deleteConversation } from '../db/index.js'

const router = Router()
router.use(requireAuth)

router.get('/', async (req, res) => {
  try {
    const rows = await listConversations(req.user.id)
    res.json({ conversations: rows.map(c => ({
      id: c.id, title: c.title, messages: c.messages,
      created_at: c.created_at, updated_at: c.updated_at
    })) })
  } catch (e) { res.status(500).json({ error: e.message }) }
})

router.post('/', async (req, res) => {
  try {
    const c = await saveConversation({
      id: req.body?.id || null,
      user_id: req.user.id,
      title: String(req.body?.title || '新对话').slice(0, 120),
      messages: Array.isArray(req.body?.messages) ? req.body.messages.slice(-200) : []
    })
    res.status(201).json({ conversation: c })
  } catch (e) { res.status(500).json({ error: e.message }) }
})

router.get('/:id', async (req, res) => {
  try {
    const c = await getConversation(req.params.id, req.user.id)
    if (!c) return res.status(404).json({ error: '对话不存在' })
    res.json({ conversation: c })
  } catch (e) { res.status(500).json({ error: e.message }) }
})

router.delete('/:id', async (req, res) => {
  try {
    if (!(await deleteConversation(req.params.id, req.user.id))) return res.status(404).json({ error: '对话不存在' })
    res.json({ ok: true })
  } catch (e) { res.status(500).json({ error: e.message }) }
})

export default router
