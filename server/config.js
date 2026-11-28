import path from 'node:path'
import { fileURLToPath } from 'node:url'
import dotenv from 'dotenv'

const here = path.dirname(fileURLToPath(import.meta.url))
dotenv.config({ path: path.resolve(here, '..', '.env') })

const num = (v, d) => {
  const n = Number(v)
  return Number.isFinite(n) && n > 0 ? n : d
}

export const config = {
  port: num(process.env.PORT, 5189),
  host: process.env.HOST || '127.0.0.1',
  jwtSecret: process.env.JWT_SECRET || 'dev-only-please-change-this-secret',
  jwtExpires: process.env.JWT_EXPIRES || '7d',
  databaseUrl: process.env.DATABASE_URL || '',

  // 模型配置：Key 只存在于服务器进程，绝不下发前端
  modelBase: (process.env.MODEL_BASE_URL || '').replace(/\/$/, ''),
  modelKey: process.env.MODEL_API_KEY || '',
  modelName: process.env.MODEL_NAME || '',
  modelSystem: process.env.MODEL_SYSTEM_PROMPT || '',
  modelTimeout: num(process.env.MODEL_TIMEOUT_MS, 60000),

  // 按用户限流：每分钟最多生成次数
  ratePerMinute: num(process.env.RATE_LIMIT_PER_MINUTE, 8),

  // 前端来源（Vite dev / 生产同源留空即可）
  corsOrigin: process.env.CORS_ORIGIN || 'http://127.0.0.1:5188'
}

if (!config.databaseUrl) {
  throw new Error('缺少 DATABASE_URL：请在 .env 中配置 PostgreSQL 连接串（参照 .env.example）')
}

export const modelConfigured = () => !!(config.modelBase && config.modelKey && config.modelName)
