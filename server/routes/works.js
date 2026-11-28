import { Router } from 'express'
import { requireAuth } from '../middleware/auth.js'
import { createWork, listWorks, getWork, deleteWork } from '../db/index.js'

const router = Router()
router.use(requireAuth)

router.get('/', async (req, res) => {
  try {
    const rows = await listWorks(req.user.id)
    // 列表不回传完整源文件，减小体积
    res.json({ works: rows.map(w => ({
      id: w.id, name: w.name, thumbnail: w.thumbnail,
      created_at: w.created_at, updated_at: w.updated_at,
      objects: (w.source?.fabric?.objects || []).length
    })) })
  } catch (e) { res.status(500).json({ error: e.message }) }
})

router.post('/', async (req, res) => {
  try {
    const name = String(req.body?.name || '未命名海报').slice(0, 120)
    const source = req.body?.source
    if (!source?.fabric || !Array.isArray(source.fabric.objects)) {
      return res.status(400).json({ error: '源文件格式不合法' })
    }
    const w = await createWork({
      user_id: req.user.id,
      name,
      source,
      thumbnail: String(req.body?.thumbnail || '').slice(0, 2_000_000)
    })
    res.status(201).json({ work: { id: w.id, name: w.name, created_at: w.created_at } })
  } catch (e) { res.status(500).json({ error: e.message }) }
})

router.get('/:id', async (req, res) => {
  try {
    const w = await getWork(req.params.id, req.user.id)
    if (!w) return res.status(404).json({ error: '作品不存在' })
    res.json({ work: w })
  } catch (e) { res.status(500).json({ error: e.message }) }
})

router.delete('/:id', async (req, res) => {
  try {
    if (!(await deleteWork(req.params.id, req.user.id))) return res.status(404).json({ error: '作品不存在' })
    res.json({ ok: true })
  } catch (e) { res.status(500).json({ error: e.message }) }
})

export default router
