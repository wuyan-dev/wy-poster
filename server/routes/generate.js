import { Router } from 'express'
import { config, modelConfigured } from '../config.js'
import { requireAuth } from '../middleware/auth.js'
import { rateLimit } from '../middleware/rateLimit.js'

const router = Router()

// 系统提示默认放服务端；前端可传自定义提示，但 Key 永远只从服务器环境变量取。
const DEFAULT_SYS = '你是海报设计助手。只输出一个 JSON 对象，不要解释、不要 markdown 代码块。格式：{"app":"poster-studio","version":2,"name":"作品名","canvas":{"width":1080,"height":608},"fabric":{"version":"5.3.0","background":"#FFFFFF","objects":[...]}}。objects 是 Fabric 对象数组，每个对象含 type/left/top/width/height/fill/name 等。画布 1080x608：左上品牌位(28,22)50x50；主标题(40,92)白色70号；黄色副标(40,176)。左侧小人(45,252)。右侧白色副标卡(540,92,510,112)与四个数据卡(x=540/803,y=222/378,247x140)。底部深蓝条(0,540,1080,68)。文字对象尽量用 textbox 且 splitByGrapheme:true。'

router.post('/', requireAuth, rateLimit(config.ratePerMinute), async (req, res) => {
  if (!modelConfigured()) {
    return res.status(503).json({ error: '服务器尚未配置模型（MODEL_BASE_URL / MODEL_API_KEY / MODEL_NAME）' })
  }
  const prompt = String(req.body?.prompt || '').trim()
  if (!prompt) return res.status(400).json({ error: '需求不能为空' })
  if (prompt.length > 4000) return res.status(400).json({ error: '需求过长（上限 4000 字）' })

  try {
    const resp = await fetch(`${config.modelBase}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${config.modelKey}`
      },
      body: JSON.stringify({
        model: config.modelName,
        messages: [
          { role: 'system', content: config.modelSystem || DEFAULT_SYS },
          { role: 'user', content: prompt }
        ],
        temperature: 0.6
      }),
      signal: AbortSignal.timeout(config.modelTimeout)
    })
    if (!resp.ok) {
      const detail = (await resp.text()).slice(0, 200)
      // 不回显任何请求头信息，避免 Key 泄露
      return res.status(502).json({ error: `模型返回 HTTP ${resp.status}：${detail}` })
    }
    const data = await resp.json()
    let txt = String(data?.choices?.[0]?.message?.content || '').trim()
    txt = txt.replace(/^```(?:json)?\s*/, '').replace(/\s*```$/, '')
    const src = JSON.parse(txt)
    if (!src.fabric || !Array.isArray(src.fabric.objects) || !src.fabric.objects.length) {
      return res.status(502).json({ error: '模型未返回合法源文件（缺少 fabric.objects）' })
    }
    res.json({ source: src })
  } catch (e) {
    const msg = e.name === 'TimeoutError' || e.name === 'AbortError' ? '模型响应超时' : e.message
    res.status(502).json({ error: '生成失败：' + msg })
  }
})

// 前端读取服务端模型状态（只返回是否配置和模型名，不含 Key）
router.get('/status', requireAuth, (_req, res) => {
  res.json({ configured: modelConfigured(), model: config.modelName || '', ratePerMinute: config.ratePerMinute })
})

export default router
