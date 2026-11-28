import express from 'express'
import cors from 'cors'
import path from 'node:path'
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { config } from './config.js'
import { initDb } from './db/index.js'
import authRoutes from './routes/auth.js'
import generateRoutes from './routes/generate.js'
import worksRoutes from './routes/works.js'
import convsRoutes from './routes/convs.js'

const app = express()
app.use(cors({ origin: config.corsOrigin, credentials: true }))
app.use(express.json({ limit: '20mb' }))

app.get('/api/health', (_req, res) => res.json({ ok: true, service: 'wy-poster-api' }))
app.use('/api/auth', authRoutes)
app.use('/api/generate', generateRoutes)
app.use('/api/works', worksRoutes)
app.use('/api/conversations', convsRoutes)

// 生产模式：同一进程托管前端构建产物（dev 时 dist 不存在，自动跳过）
const here = path.dirname(fileURLToPath(import.meta.url))
const distDir = path.resolve(here, '..', 'dist')
if (existsSync(distDir)) {
  app.use(express.static(distDir))
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next()
    res.sendFile(path.join(distDir, 'index.html'))
  })
}

app.use((err, _req, res, _next) => res.status(500).json({ error: err.message }))

await initDb()
app.listen(config.port, config.host, () => {
  console.log(`[api] http://${config.host}:${config.port}  (CORS: ${config.corsOrigin})`)
})
