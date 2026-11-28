// 存储层：纯 PostgreSQL 实现（方案已定，不做其他后端降级）。
export * from './postgres.js'
export { init as initDb } from './postgres.js'
