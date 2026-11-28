// 端到端自测：注册/登录/作品隔离/限流/Key 不下发
// 用法：先启动 server/index.js，再 node server/selftest.js
const BASE = process.env.TEST_BASE || 'http://127.0.0.1:5189'
const R = []
const ok = (k, v) => R.push(`${k}=${v ? 'ok' : 'fail'}`)
const stamp = Date.now()
const userA = `testA${stamp}@example.com`
const userB = `testB${stamp}@example.com`
const PW = 'testpass123'
let tokenA = '', tokenB = '', workId = ''

const call = async (path, { method = 'GET', token, body } = {}) => {
  const headers = { 'Content-Type': 'application/json' }
  if (token) headers.Authorization = 'Bearer ' + token
  const r = await fetch(BASE + path, { method, headers, body: body ? JSON.stringify(body) : undefined })
  let data = {}
  try { data = await r.json() } catch (e) { /* 空响应 */ }
  return { status: r.status, data, headers: r.headers }
}

const source = {
  app: 'poster-studio', version: 2, name: '自测海报',
  canvas: { width: 1080, height: 608 },
  fabric: { version: '5.3.0', background: '#fff', objects: [{ type: 'textbox', text: '测试', left: 10, top: 10 }] }
}

;(async () => {
  try {
    let r = await call('/api/health')
    ok('health', r.status === 200 && r.data.ok)

    r = await call('/api/auth/register', { method: 'POST', body: { email: userA, password: PW } })
    ok('register', r.status === 201 && !!r.data.token)
    tokenA = r.data.token

    r = await call('/api/auth/register', { method: 'POST', body: { email: userB, password: PW } })
    tokenB = r.data.token
    ok('register_b', r.status === 201 && !!tokenB)

    r = await call('/api/auth/login', { method: 'POST', body: { email: userA, password: 'wrong' } })
    ok('wrong_pw_rejected', r.status === 401)

    r = await call('/api/auth/login', { method: 'POST', body: { email: userA, password: PW } })
    ok('login', r.status === 200 && !!r.data.token)

    r = await call('/api/works', { method: 'POST', token: tokenA, body: { name: 'A的海报', source, thumbnail: 'data:image/png;base64,xxx' } })
    ok('create_work', r.status === 201 && !!r.data.work?.id)
    workId = r.data.work?.id

    r = await call('/api/works', { token: tokenA })
    ok('list_own', r.status === 200 && r.data.works.length >= 1)

    r = await call('/api/works', { token: tokenB })
    ok('isolated_list', r.status === 200 && r.data.works.length === 0)

    r = await call('/api/works/' + workId, { token: tokenB })
    ok('isolated_get', r.status === 404)

    r = await call('/api/works/' + workId, { token: tokenA })
    ok('get_own', r.status === 200 && r.data.work?.source?.fabric?.objects?.length === 1)

    // 模型未配置时返回 503，且错误体不含 Key
    r = await call('/api/generate/status', { token: tokenA })
    ok('generate_status', r.status === 200 && typeof r.data.configured === 'boolean')
    ok('no_key_in_status', !JSON.stringify(r.data).includes('wuyan'))

    r = await call('/api/conversations', { method: 'POST', token: tokenA, body: { title: '会话1', messages: [{ role: 'user', text: 'hi' }] } })
    ok('save_conv', r.status === 201 && !!r.data.conversation?.id)

    r = await call('/api/conversations', { token: tokenB })
    ok('conv_isolated', r.status === 200 && r.data.conversations.length === 0)

    // 限流：模型未配置时 POST /api/generate 会先过限流中间件再返回 503，
    // 所以连续请求超过阈值（.env 里 8 次/分钟）应命中 429
    let hit429 = false
    let sawLimitHeader = false
    for (let i = 0; i < 12; i++) {
      const g = await call('/api/generate', { method: 'POST', token: tokenA, body: { prompt: '测试' } })
      if (g.headers?.get?.('x-ratelimit-limit')) sawLimitHeader = true
      if (g.status === 429) { hit429 = true; break }
    }
    ok('rate_limit_headers', sawLimitHeader)
    ok('rate_limit_429', hit429)
  } catch (e) {
    R.push('ERROR=' + e.message)
  }
  console.log(R.join(' | '))
})()
