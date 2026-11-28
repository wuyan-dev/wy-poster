// PostgreSQL 实现：生产环境配置 DATABASE_URL 后自动启用。
import pg from 'pg'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { config } from '../config.js'

const { Pool } = pg
const here = path.dirname(fileURLToPath(import.meta.url))
// 用户资料字段统一在这里声明，避免各处 SELECT 漏列导致前端拿到 undefined
const USER_COLS = 'id,email,password_hash,display_name,avatar_data,created_at'
let pool

export async function init() {
  const ssl = /sslmode=require/i.test(config.databaseUrl) ? { rejectUnauthorized: false } : undefined
  pool = new Pool({ connectionString: config.databaseUrl, ssl })
  // schema.sql 内含幂等 ALTER，启动时自动把旧库补到最新结构
  await pool.query(fs.readFileSync(path.resolve(here, 'schema.sql'), 'utf8'))
}

export async function createUser({ email, password_hash, display_name = '' }) {
  const { rows } = await pool.query(
    `INSERT INTO users(id,email,password_hash,display_name) VALUES(gen_random_uuid(),$1,$2,$3)
     ON CONFLICT(email) DO NOTHING RETURNING ${USER_COLS}`,
    [email, password_hash, display_name])
  return rows[0] || null
}
export async function findUserByEmail(email) {
  const { rows } = await pool.query(`SELECT ${USER_COLS} FROM users WHERE email=$1`, [email])
  return rows[0] || null
}
export async function findUserById(id) {
  const { rows } = await pool.query(`SELECT ${USER_COLS} FROM users WHERE id=$1`, [id])
  return rows[0] || null
}
export async function updateUserProfile(id, { display_name, avatar_data }) {
  const { rows } = await pool.query(
    `UPDATE users SET display_name=$2, avatar_data=$3 WHERE id=$1 RETURNING ${USER_COLS}`,
    [id, display_name, avatar_data])
  return rows[0] || null
}

export async function createWork({ user_id, name, source, thumbnail }) {
  const { rows } = await pool.query(
    'INSERT INTO works(id,user_id,name,source,thumbnail) VALUES(gen_random_uuid(),$1,$2,$3::jsonb,$4) RETURNING id,user_id,name,source,thumbnail,created_at,updated_at',
    [user_id, name, JSON.stringify(source), thumbnail || ''])
  return rows[0]
}
export async function listWorks(user_id) {
  const { rows } = await pool.query('SELECT id,user_id,name,source,thumbnail,created_at,updated_at FROM works WHERE user_id=$1 ORDER BY updated_at DESC', [user_id])
  return rows
}
export async function getWork(id, user_id) {
  const { rows } = await pool.query('SELECT id,user_id,name,source,thumbnail,created_at,updated_at FROM works WHERE id=$1 AND user_id=$2', [id, user_id])
  return rows[0] || null
}
export async function deleteWork(id, user_id) {
  const { rowCount } = await pool.query('DELETE FROM works WHERE id=$1 AND user_id=$2', [id, user_id])
  return rowCount > 0
}

export async function saveConversation({ id, user_id, title, messages }) {
  if (id) {
    const { rows } = await pool.query(
      'UPDATE conversations SET title=$1,messages=$2::jsonb,updated_at=now() WHERE id=$3 AND user_id=$4 RETURNING id,user_id,title,messages,created_at,updated_at',
      [title || '新对话', JSON.stringify(messages || []), id, user_id])
    if (rows[0]) return rows[0]
  }
  const { rows } = await pool.query(
    'INSERT INTO conversations(id,user_id,title,messages) VALUES(gen_random_uuid(),$1,$2,$3::jsonb) RETURNING id,user_id,title,messages,created_at,updated_at',
    [user_id, title || '新对话', JSON.stringify(messages || [])])
  return rows[0]
}
export async function listConversations(user_id) {
  const { rows } = await pool.query('SELECT id,user_id,title,messages,created_at,updated_at FROM conversations WHERE user_id=$1 ORDER BY updated_at DESC', [user_id])
  return rows
}
export async function getConversation(id, user_id) {
  const { rows } = await pool.query('SELECT id,user_id,title,messages,created_at,updated_at FROM conversations WHERE id=$1 AND user_id=$2', [id, user_id])
  return rows[0] || null
}
export async function deleteConversation(id, user_id) {
  const { rowCount } = await pool.query('DELETE FROM conversations WHERE id=$1 AND user_id=$2', [id, user_id])
  return rowCount > 0
}
