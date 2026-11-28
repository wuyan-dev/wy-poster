/* 本地偏好与文件命名规范：真实读写 localStorage，不做摆设开关。
   只保存界面/导出偏好；作品与账号在服务器，不在这里。 */

const KEY = 'wy-poster-settings-v1'

export const DEFAULTS = {
  // 导出
  defaultScale: '2',           // 默认清晰度 1/2/3/4
  namePrefix: '',              // 文件名前缀
  nameIncludeProject: true,    // 文件名含项目名
  nameIncludeSize: true,       // 含画布尺寸
  nameIncludeScale: true,      // 含导出倍数（图片）
  nameIncludeTime: true,       // 含日期时间
  nameSeparator: '_',          // 分隔符 _ 或 -
  // 新建
  newDefaultName: '未命名海报',
  newDefaultBg: '#ffffff',
  // 界面
  theme: 'light',
  propFontSize: '13',          // 属性面板字号 px
  showObjectCount: true        // 状态栏显示对象数
}

const BOOL_KEYS = ['nameIncludeProject', 'nameIncludeSize', 'nameIncludeScale', 'nameIncludeTime', 'showObjectCount']

export function loadSettings() {
  let raw = {}
  try { raw = JSON.parse(localStorage.getItem(KEY) || '{}') || {} } catch (_) { raw = {} }
  const out = { ...DEFAULTS }
  for (const k of Object.keys(DEFAULTS)) {
    if (!(k in raw)) continue
    out[k] = BOOL_KEYS.includes(k) ? (raw[k] === true || raw[k] === 'true') : String(raw[k])
    if (k === 'showObjectCount') out[k] = raw[k] === true || raw[k] === 'true'
  }
  return out
}

export function saveSettings(patch) {
  const next = { ...loadSettings(), ...(patch || {}) }
  localStorage.setItem(KEY, JSON.stringify(next))
  return next
}

export function resetSettings() {
  localStorage.removeItem(KEY)
  return { ...DEFAULTS }
}

/* 导出文件名：项目名_尺寸_倍数_时间.png，各段由设置开关决定 */
export function fileStamp(d = new Date()) {
  const p = n => String(n).padStart(2, '0')
  return '' + d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + '-' + p(d.getHours()) + p(d.getMinutes())
}

function safe(s) {
  return String(s || '').replace(/[\\/:*?"<>|\r\n]/g, '_').replace(/\s+/g, ' ').trim().slice(0, 60)
}

export function buildFileName({ name, width, height, scale, ext, kind }) {
  const s = loadSettings()
  const sep = s.nameSeparator === '-' ? '-' : '_'
  const parts = []
  if (s.namePrefix) parts.push(safe(s.namePrefix))
  if (s.nameIncludeProject && name) parts.push(safe(name))
  if (s.nameIncludeSize && width && height) parts.push(width + 'x' + height)
  if (kind === 'image' && s.nameIncludeScale && scale) parts.push(scale + 'x')
  if (s.nameIncludeTime) parts.push(fileStamp())
  const base = parts.filter(Boolean).join(sep) || (kind === 'source' ? '海报' : 'poster')
  return kind === 'source' ? base + '.源文件.json' : base + '.' + ext
}

/* 把偏好应用到界面：清晰度、属性字号、状态栏对象数 */
export function applySettings() {
  const s = loadSettings()
  const mult = document.getElementById('mult')
  if (mult) {
    mult.value = ['1', '2', '3', '4'].includes(s.defaultScale) ? s.defaultScale : '2'
    window.updateMultTip && window.updateMultTip(mult.value)
  }
  const props = document.getElementById('props')
  if (props) props.style.fontSize = s.propFontSize + 'px'
  const count = document.getElementById('statusInfo')
  if (count) count.style.display = s.showObjectCount ? '' : 'none'
  return s
}

/* 本地数据：明确列出将被清除的键，避免误删云端作品 */
export const LOCAL_KEYS = ['posterai_convs', 'posterai_cfg', 'wy-poster-theme', KEY]

export function clearLocalData() {
  const removed = []
  for (const k of LOCAL_KEYS) {
    if (localStorage.getItem(k) != null) { localStorage.removeItem(k); removed.push(k) }
  }
  return removed
}
