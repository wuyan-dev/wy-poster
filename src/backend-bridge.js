// 后端接入层：登录门、账户区、个人资料、作品保存/打开、模型状态。
// 编辑器内核（legacy.js）不动，全部通过 window 钩子协作。
// 界面规范：任何控件都要让第一次使用的陌生人看懂，不用缩写、不用 ID 当昵称、不用图标代替文字。
import { api, setToken, isAuthed } from './api.js'

const $ = id => document.getElementById(id)
const toast = msg => window.showToast ? window.showToast(msg) : alert(msg)
const esc = s => String(s || '').replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]))

let state = null
let modelReady = false
let convIdMap = {}
let currentUser = null      // 最近一次 /me 拿到的资料
let pendingAvatar           // undefined=不改；''=移除；dataURL=新头像

/* ---------------- 账户区：昵称 + 真实头像，不显示邮箱数字串 ---------------- */
const AVATAR_PLACEHOLDER = '<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true"><circle cx="12" cy="8.2" r="4"/><path d="M3.6 21c0-4.2 3.8-7.2 8.4-7.2s8.4 3 8.4 7.2z"/></svg>'

function avatarHTML(data, cls) {
  return data
    ? `<img class="${cls}" src="${esc(data)}" alt="我的头像">`
    : `<span class="${cls} av-empty" role="img" aria-label="尚未设置头像">${AVATAR_PLACEHOLDER}</span>`
}

function updateAccountUI(user) {
  const box = $('accountBox')
  if (!box) return
  currentUser = user || null
  if (!user) {
    box.innerHTML = `<button class="acct-btn" onclick="openAuth('login')" title="登录后可把作品保存到自己的账号">登录</button>
      <button class="acct-btn ghost" onclick="openAuth('register')" title="创建账号；不登录也能直接使用编辑器">注册</button>`
    return
  }
  const name = String(user.display_name || '').trim()
  const hasName = !!name
  // 没设昵称时明确写「设置昵称」，绝不把邮箱前缀 / 数字 ID 当名字展示
  const label = hasName ? name : '设置昵称'
  const boxEl = document.createElement('div')
  boxEl.innerHTML = `<div class="acct-user" title="点开账户菜单 · 登录邮箱：${esc(user.email || '')}">
      ${avatarHTML(user.avatar_data, 'acct-av')}
      <span class="acct-name ${hasName ? '' : 'need-setup'}">${esc(label)}</span>
      <span class="acct-caret" aria-hidden="true">▾</span>
      <div class="acct-menu" role="menu">
        <button role="menuitem" onclick="openProfile()">个人资料 · 设置昵称与头像</button>
        <button role="menuitem" onclick="showWorks()">我的作品</button>
        <button role="menuitem" onclick="saveCurrentWork()">保存到我的作品</button>
        <div class="msep"></div>
        <button role="menuitem" onclick="logout()">退出登录</button>
      </div>
    </div>`
  box.innerHTML = ''
  box.appendChild(boxEl.firstElementChild)
  const trigger = box.querySelector('.acct-user')
  trigger.setAttribute('aria-label', '账户菜单：' + label)
  // 点击展开（而非只靠 hover）：触屏可用，陌生人也能从 ▾ 看出可点
  trigger.onclick = e => {
    if (e.target.closest('.acct-menu button')) return
    e.stopPropagation()
    trigger.classList.toggle('open')
  }
}
window.updateAccountUI = updateAccountUI

/* ---------------- 个人资料弹窗 ---------------- */
function renderProfilePreview(data) {
  const el = $('profileAv')
  if (!el) return
  el.innerHTML = avatarHTML(data, 'profile-av-img')
}

function fillProfile(user) {
  currentUser = user
  pendingAvatar = undefined
  renderProfilePreview(user.avatar_data || '')
  if ($('profileName')) $('profileName').value = user.display_name || ''
  if ($('profileEmail')) $('profileEmail').textContent = user.email || '—'
  if ($('profileErr')) $('profileErr').textContent = ''
}

function openProfile() {
  if (!isAuthed()) { toast('请先登录，登录后才能设置昵称和头像'); renderAuthGate('login'); return }
  const mask = $('maskProfile')
  if (!mask) return
  mask.classList.add('show')
  fillProfile(currentUser || { email: '加载中…' })
  // 刷新最新资料，避免用旧缓存
  api.me().then(d => fillProfile(d.user)).catch(() => { /* 保留已有资料，允许离线查看 */ })
  setTimeout(() => $('profileName')?.focus(), 60)
}
window.openProfile = openProfile

function compressAvatar(file) {
  if (!file) return
  if (!/^image\/(png|jpeg|jpg|webp|gif)$/i.test(file.type)) {
    if ($('profileErr')) $('profileErr').textContent = '请选择 PNG / JPG / WebP / GIF 图片'
    return
  }
  if (file.size > 8 * 1024 * 1024) {
    if ($('profileErr')) $('profileErr').textContent = '原图超过 8MB，请换一张小一点的图片'
    return
  }
  const reader = new FileReader()
  reader.onerror = () => { if ($('profileErr')) $('profileErr').textContent = '图片读取失败，请重试' }
  reader.onload = () => {
    const img = new Image()
    img.onerror = () => { if ($('profileErr')) $('profileErr').textContent = '图片无法解析，请换一张' }
    img.onload = () => {
      const c = document.createElement('canvas')
      c.width = 160; c.height = 160
      const ctx = c.getContext('2d')
      const side = Math.min(img.width, img.height)
      // 白底：避免透明 PNG 转 JPEG 后出现黑底
      ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, 160, 160)
      ctx.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, 160, 160)
      pendingAvatar = c.toDataURL('image/jpeg', 0.82)
      renderProfilePreview(pendingAvatar)
      if ($('profileErr')) $('profileErr').textContent = ''
    }
    img.src = reader.result
  }
  reader.readAsDataURL(file)
}

function clearAvatar() {
  pendingAvatar = ''
  renderProfilePreview('')
}
window.clearAvatar = clearAvatar

async function saveProfile() {
  const name = ($('profileName')?.value || '').trim()
  const err = $('profileErr')
  if (name.length > 24) { if (err) err.textContent = '昵称最多 24 个字'; return }
  const payload = { display_name: name }
  if (pendingAvatar !== undefined) payload.avatar_data = pendingAvatar
  const btn = $('profileSave')
  if (btn) { btn.disabled = true; btn.textContent = '保存中…' }
  try {
    const d = await api.updateProfile(payload)
    currentUser = d.user
    pendingAvatar = undefined
    updateAccountUI(d.user)
    $('maskProfile')?.classList.remove('show')
    toast('资料已保存，右上角已更新')
  } catch (e) {
    if (err) err.textContent = e.message
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = '保存资料' }
  }
}
window.saveProfile = saveProfile

/* ---------------- 登录门（可关闭、可返回、Esc 可退） ---------------- */
function renderAuthGate(mode = 'login') {
  let gate = $('authGate')
  if (!gate) {
    gate = document.createElement('div')
    gate.id = 'authGate'
    document.body.appendChild(gate)
  }
  const isLogin = mode === 'login'
  gate.className = 'auth-gate show'
  gate.innerHTML = `
    <div class="auth-card" role="dialog" aria-label="${isLogin ? '登录' : '注册账号'}">
      <button class="auth-close" id="authClose" title="关闭">✕</button>
      <div class="auth-brand">梧焰·海报精修</div>
      <h2>${isLogin ? '登录' : '注册账号'}</h2>
      <p class="auth-tip">${isLogin ? '登录后可以把作品保存到自己的账号' : '创建账号，把作品保存到云端'}</p>
      ${isLogin ? '' : `<label class="auth-label" for="authName">昵称（选填）</label>
      <input id="authName" type="text" maxlength="24" placeholder="例如：梧焰" autocomplete="nickname">
      <p class="auth-fieldnote">会显示在右上角账户区，之后也能在「个人资料」里改。</p>`}
      <label class="auth-label" for="authEmail">邮箱</label>
      <input id="authEmail" type="email" placeholder="you@example.com" autocomplete="email">
      <label class="auth-label" for="authPw">密码</label>
      <input id="authPw" type="password" placeholder="至少 8 位" autocomplete="${isLogin ? 'current-password' : 'new-password'}">
      <div class="auth-err" id="authErr"></div>
      <button class="auth-primary" id="authSubmit">${isLogin ? '登录' : '注册并登录'}</button>
      <div class="auth-switch">${isLogin ? '还没有账号？' : '已有账号？'}
        <a href="#" id="authSwitch">${isLogin ? '去注册' : '去登录'}</a></div>
      <button class="auth-back" id="authBack">← 返回，不登录继续使用编辑器</button>
      <p class="auth-note">账号只用于保存你的作品，只有你自己能看到。忘记密码请联系站点管理员。</p>
    </div>`
  const close = () => gate.classList.remove('show')
  $('authClose').onclick = close
  $('authBack').onclick = close
  gate.onclick = e => { if (e.target === gate) close() }
  $('authSwitch').onclick = e => { e.preventDefault(); renderAuthGate(isLogin ? 'register' : 'login') }
  $('authSubmit').onclick = async () => {
    const email = $('authEmail').value.trim(), pw = $('authPw').value
    const nickname = $('authName')?.value || ''
    const err = $('authErr')
    if (!email || !pw) { err.textContent = '请填邮箱和密码'; return }
    err.textContent = ''
    try {
      const data = isLogin ? await api.login(email, pw) : await api.register(email, pw, nickname)
      setToken(data.token)
      close()
      if (data.user) updateAccountUI(data.user)   // 立刻生效，不等 /me 往返
      await afterLogin()
      toast('登录成功，作品已同步到你的账号')
      window.syncMeta && window.syncMeta()
    } catch (e) { err.textContent = e.message }
  }
  const enter = e => { if (e.key === 'Enter') $('authSubmit').click() }
  ;['authName', 'authEmail', 'authPw'].forEach(id => { const el = $(id); if (el) el.onkeydown = enter })
  setTimeout(() => $('authEmail')?.focus(), 50)
}
window.openAuth = mode => renderAuthGate(mode === 'register' ? 'register' : 'login')

function logout() {
  setToken('')
  currentUser = null
  updateAccountUI(null)
  toast('已退出登录，编辑器仍可继续使用')
}

/* ---------------- 登录后：可见界面必须真的变化 ---------------- */
async function afterLogin() {
  // 1. 账户区：显示昵称 + 头像，替换掉「登录 / 注册」
  try {
    const me = await api.me()
    updateAccountUI(me.user)
  } catch (_) { /* 保留登录接口返回的资料 */ }
  // 2. 模型状态（当前版本不用，但保留状态供后续版本）
  try {
    const st = await api.generateStatus()
    modelReady = st.configured
    window.__modelReady = modelReady
  } catch (_) { /* 未配置不影响编辑器 */ }
  // 3. 远程会话（对话外壳当前隐藏，保留同步以免数据不一致）
  try {
    const remote = await api.listConvs()
    state.loadRemoteConvs(remote)
    remote.forEach(c => { convIdMap[c.id] = c.id })
  } catch (_) { /* 离线时静默 */ }
}

/* ---------------- 会话同步钩子 ---------------- */
function installSyncHook() {
  let timer = null
  window.__syncConvs = conv => {
    clearTimeout(timer)
    timer = setTimeout(async () => {
      try {
        const backendId = convIdMap[String(conv.id)] || (String(conv.id).includes('-') ? conv.id : null)
        const d = await api.saveConv(backendId, conv.title, conv.msgs)
        if (d.conversation?.id) {
          convIdMap[String(conv.id)] = d.conversation.id
          conv.id = d.conversation.id
          convIdMap[String(conv.id)] = d.conversation.id
        }
      } catch (_) { /* 离线时静默 */ }
    }, 700)
  }
  window.__apiGenerate = async prompt => (await api.generate(prompt)).source
}

/* ---------------- 作品列表 ---------------- */
async function showWorks() {
  if (!isAuthed()) { toast('请先登录，登录后才能查看「我的作品」'); renderAuthGate('login'); return }
  let mask = $('maskWorks')
  if (!mask) {
    mask = document.createElement('div')
    mask.id = 'maskWorks'
    mask.className = 'mask'
    mask.innerHTML = `<div class="dlg" style="width:760px">
      <div class="hd"><b>我的作品</b><button onclick="hideMask('maskWorks')">✕</button></div>
      <div id="worksGrid" class="works-grid"></div>
    </div>`
    document.body.appendChild(mask)
    mask.onclick = e => { if (e.target === mask) mask.classList.remove('show') }
  }
  mask.classList.add('show')
  const grid = $('worksGrid')
  grid.innerHTML = '<div class="muted">加载中…</div>'
  try {
    const works = await api.listWorks()
    grid.innerHTML = works.length ? '' : '<div class="muted">还没有作品。点顶栏的「保存到我的作品」即可存档。</div>'
    works.forEach(w => {
      const d = document.createElement('div')
      d.className = 'work-item'
      d.innerHTML = `<img src="${esc(w.thumbnail || '')}" alt="">
        <div class="wname">${esc(w.name || '未命名')}</div>
        <div class="wmeta">${w.objects || 0} 对象 · ${new Date(w.created_at).toLocaleString('zh-CN')}</div>
        <div class="wacts"><button data-act="open">打开编辑</button><button data-act="del">删除</button></div>`
      d.querySelector('[data-act="open"]').onclick = async () => {
        try {
          const full = await api.getWork(w.id)
          const src = full.source || full
          const ok = window.openWorkSource ? window.openWorkSource(src, full.name || w.name)
                                          : window.enterEditor(JSON.stringify(src), full.name)
          if (ok === false) return
          mask.classList.remove('show')
          window.goEditor && window.goEditor()
          toast('已打开：' + (full.name || w.name))
        } catch (e) { toast('打开失败：' + e.message) }
      }
      d.querySelector('[data-act="del"]').onclick = async () => {
        if (!confirm('删除作品「' + w.name + '」？')) return
        try { await api.deleteWork(w.id); showWorks() } catch (e) { toast('删除失败：' + e.message) }
      }
      grid.appendChild(d)
    })
  } catch (e) { grid.innerHTML = '<div class="muted">加载失败：' + esc(e.message) + '</div>' }
}

/* ---------------- 保存到作品 ---------------- */
function saveCurrentWork() {
  if (!isAuthed()) { toast('请先登录，登录后才能保存到「我的作品」'); renderAuthGate('login'); return }
  const src = state.currentSource()
  if (!src) { toast('当前没有可保存的海报'); return }
  const name = window.currentWorkName ? window.currentWorkName() : state.currentName()
  src.name = name
  let thumb = ''
  try { thumb = state.canvas.toDataURL({ format: 'png', multiplier: 0.25 }) } catch (_) { /* ignore */ }
  toast('正在保存…')
  api.createWork(name, src, thumb)
    .then(() => { window.markSaved && window.markSaved(); toast('已保存到我的作品：' + name) })
    .catch(e => toast('保存失败：' + e.message))
}

/* ---------------- 初始化 ---------------- */
export async function initBackend(poster) {
  state = poster
  window.logout = logout
  window.showWorks = showWorks
  window.saveCurrentWork = saveCurrentWork
  window.updateAccountUI = updateAccountUI
  window.openProfile = openProfile
  window.saveProfile = saveProfile
  window.clearAvatar = clearAvatar
  installSyncHook()

  // 头像选择：只绑一次，压缩后写入待提交变量
  const avInput = $('avatarFile')
  if (avInput) avInput.addEventListener('change', e => {
    const f = e.target.files?.[0]
    if (f) compressAvatar(f)
    e.target.value = ''
  })

  // 点击别处关闭账户菜单 / Esc 关闭弹窗
  document.addEventListener('click', () => document.querySelectorAll('.acct-user.open').forEach(el => el.classList.remove('open')))
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return
    $('maskProfile')?.classList.remove('show')
    $('authGate')?.classList.remove('show')
  })

  const selftestMode = /[?&](selftest|avatartest|apptest|gentest|srctest|uitest|profiletest)=1/.test(location.search)
  if (selftestMode) { updateAccountUI(null); return }

  if (!isAuthed()) { updateAccountUI(null); return }
  await afterLogin()
}
