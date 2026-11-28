// 编辑器界面增强层：不改 legacy.js（机械抽取产物），只在 boot 之后覆盖/补充全局行为。
// 负责：初始元信息、对象数实时同步、重命名、新建空白、作品打开、视图路由、设置、界面自测。
import { loadSettings, saveSettings, resetSettings, buildFileName, applySettings, clearLocalData } from './settings.js'
import { applyTheme } from './theme.js'

const $ = id => document.getElementById(id)

const PANEL = { studio:'lpLayers', insert:'lpInsert', edit:'lpEdit', assets:'lpAssets', bg:'lpBg' }
const PANEL_TITLE = { studio:'图层', insert:'插入', edit:'编辑', assets:'素材', bg:'背景' }
// 这四组老自测需要直接看到编辑器；uitest 自己控制路由
const FORCE_EDITOR = /[?&](selftest|avatartest|apptest|gentest|srctest)=1/

let poster = null
let currentName = '未命名海报'

function showToast(msg) {
  const t = $('toast')
  if (!t) return
  t.textContent = msg
  t.classList.add('show')
  clearTimeout(t._t)
  t._t = setTimeout(() => t.classList.remove('show'), 2400)
}
window.showToast = showToast

function canvasSize() { return { width: 1080, height: 608 } }

function setMeta(src) {
  const n = (src?.fabric?.objects || []).length
  const sz = src?.canvas || canvasSize()
  const name = currentName || '未命名海报'
  const text = name + ' · ' + n + ' 个对象 · ' + sz.width + ' × ' + sz.height
  if ($('edMeta')) $('edMeta').textContent = text
  if ($('statusInfo')) $('statusInfo').textContent = text
  if ($('editingName')) $('editingName').textContent = '正在编辑：' + name
}

function syncMeta() {
  if (!poster) return
  try { setMeta(poster.buildSource()) } catch (_) { /* 画布尚未就绪 */ }
}

function markSaved() {
  $('dot')?.classList.remove('dirty')
  const t = $('savetxt'); if (t) t.textContent = '已保存'
}
function markUnsaved() {
  $('dot')?.classList.add('dirty')
  const t = $('savetxt'); if (t) t.textContent = '未保存修改'
}

// 统一的「把一份源文件放到画布上」入口：载入 / 新建 / 重命名 / 打开作品都走这里
function openSource(src, name) {
  if (!poster || !src) return false
  try {
    currentName = String(name || src.name || '未命名海报').slice(0, 120)
    poster.loadSource(src)
    setMeta(src)
    markSaved()
    ;['maskAI', 'maskWorks', 'maskNew', 'maskRename'].forEach(id => $(id)?.classList.remove('show'))
    setTimeout(() => {
      try {
        window.setZoom && window.setZoom($('zoom')?.value || 72)
        poster.canvas.requestRenderAll()
        syncMeta()
      } catch (_) { /* 视图尚未显示 */ }
    }, 120)
    return true
  } catch (e) {
    alert('源文件载入失败：' + e.message)
    return false
  }
}

function loadJsonText(text, fallbackName) {
  try {
    const s = JSON.parse(text)
    if (!s.fabric || !Array.isArray(s.fabric.objects)) throw new Error('缺少 fabric.objects')
    return openSource(s, s.name || fallbackName)
  } catch (err) {
    alert('源文件解析失败：' + err.message)
    return false
  }
}

function bindJsonDrop(target) {
  if (!target) return
  target.addEventListener('dragover', e => {
    if (e.dataTransfer?.types?.includes('Files')) {
      e.preventDefault()
      target.classList.add('dragover', 'over')
    }
  })
  target.addEventListener('dragleave', () => target.classList.remove('dragover', 'over'))
  target.addEventListener('drop', e => {
    target.classList.remove('dragover', 'over')
    const f = e.dataTransfer?.files?.[0]
    if (!f || !/\.json$/i.test(f.name)) return   // 图片拖拽交给 legacy.js
    e.preventDefault()
    const r = new FileReader()
    r.onload = () => loadJsonText(r.result, f.name.replace(/\.json$/i, ''))
    r.readAsText(f)
  })
}

/* ---------------- 视图路由：首页 / 文档 / 编辑器 ---------------- */
function currentView() {
  if (FORCE_EDITOR.test(location.search)) return 'editor'
  const h = (location.hash || '').replace(/^#\/?/, '')
  if (h === 'editor' || h === 'app') return 'editor'
  if (h === 'docs' || h === 'doc') return 'docs'
  return 'home'
}
function route() {
  const v = currentView()
  const landing = $('landingView'), docs = $('docsView'), ed = $('editorView')
  if (landing) landing.style.display = v === 'home' ? '' : 'none'
  if (docs) docs.style.display = v === 'docs' ? '' : 'none'
  if (ed) ed.classList.toggle('on', v === 'editor')
  document.body.classList.toggle('in-editor', v === 'editor')
  if (v === 'editor') {
    // 编辑器 DOM 常驻但可能一直隐藏，切回来必须重设画布尺寸
    setTimeout(() => {
      try {
        window.setZoom && window.setZoom($('zoom')?.value || 72)
        poster?.canvas?.requestRenderAll()
        syncMeta()
      } catch (_) { /* ignore */ }
    }, 60)
  }
}
window.goHome = () => { location.hash = '#/' }
window.goDocs = () => { location.hash = '#docs' }
window.goEditor = () => { location.hash = '#editor' }
window.route = route

/* ---------------- 重命名 / 新建空白 / 打开作品 ---------------- */
window.renameCurrent = () => {
  const m = $('maskRename'); if (!m) return
  const inp = $('renameInput'); if (inp) inp.value = currentName
  m.classList.add('show')
  setTimeout(() => inp?.select(), 50)
}
window.confirmRename = () => {
  const v = ($('renameInput')?.value || '').trim()
  if (!v) { showToast('名称不能为空'); return }
  // 只改名字，不重载画布：避免 loadFromJSON 的异步回调与随后的「新建空白」发生竞态
  currentName = v
  if (poster.setName) poster.setName(v)
  setMeta(poster.buildSource())
  markUnsaved()
  $('maskRename')?.classList.remove('show')
  showToast('已重命名为：' + v)
}
window.newBlank = () => {
  const m = $('maskNew'); if (!m) return
  if ($('newName')) $('newName').value = '未命名海报'
  m.classList.add('show')
  setTimeout(() => $('newName')?.select(), 50)
}
window.confirmNewBlank = () => {
  const name = ($('newName')?.value || '').trim() || '未命名海报'
  const bg = $('newBg')?.value || '#ffffff'
  const sz = canvasSize()
  const src = {
    app: 'poster-studio', version: 2, name,
    canvas: { width: sz.width, height: sz.height },
    fabric: { version: '5.3.0', background: bg, objects: [] }
  }
  // Fabric 的 loadFromJSON 在 objects 为空数组时不会清空现有画布，必须显式 clear
  try {
    poster.canvas.clear()
    poster.canvas.backgroundColor = bg
    poster.canvas.requestRenderAll()
  } catch (_) { /* ignore */ }
  openSource(src, name)
  window.railGo && window.railGo('insert')
  showToast('已新建空白海报，从左侧「插入」开始设计')
}
// 兼容作品列表原调用；也供外部直接打开一份 source
window.enterEditor = (srcJson, name) => {
  try { return openSource(typeof srcJson === 'string' ? JSON.parse(srcJson) : srcJson, name) }
  catch (e) { alert('源文件载入失败：' + e.message); return false }
}
window.openWorkSource = (src, name) => openSource(src, name)
window.currentWorkName = () => currentName
window.syncMeta = syncMeta
window.markSaved = markSaved
window.markUnsaved = markUnsaved

window.updateMultTip = v => {
  const tip = $('multTip')
  if (tip) tip.textContent = v + '× = ' + (1080 * Number(v)) + ' × ' + (608 * Number(v))
}

export function initEditorUI(p) {
  poster = p

  // 0. 设置：打开时回填真实偏好，保存时真正写入 localStorage 并作用到界面
  const readSetForm = () => ({
    defaultScale: $('setScale')?.value || '2',
    namePrefix: ($('setPrefix')?.value || '').trim(),
    nameIncludeProject: !!$('setIncProject')?.checked,
    nameIncludeSize: !!$('setIncSize')?.checked,
    nameIncludeScale: !!$('setIncScale')?.checked,
    nameIncludeTime: !!$('setIncTime')?.checked,
    nameSeparator: $('setSep')?.value === '-' ? '-' : '_',
    newDefaultName: ($('setNewName')?.value || '').trim() || '未命名海报',
    newDefaultBg: $('setNewBg')?.value || '#ffffff',
    theme: $('setTheme')?.value || 'light',
    propFontSize: $('setPropFont')?.value || '13',
    showObjectCount: !!$('setShowCount')?.checked
  })
  const fillSetForm = s => {
    if ($('setScale')) $('setScale').value = s.defaultScale
    if ($('setPrefix')) $('setPrefix').value = s.namePrefix || ''
    if ($('setIncProject')) $('setIncProject').checked = s.nameIncludeProject
    if ($('setIncSize')) $('setIncSize').checked = s.nameIncludeSize
    if ($('setIncScale')) $('setIncScale').checked = s.nameIncludeScale
    if ($('setIncTime')) $('setIncTime').checked = s.nameIncludeTime
    if ($('setSep')) $('setSep').value = s.nameSeparator
    if ($('setNewName')) $('setNewName').value = s.newDefaultName
    if ($('setNewBg')) $('setNewBg').value = s.newDefaultBg
    if ($('setTheme')) $('setTheme').value = s.theme
    if ($('setPropFont')) $('setPropFont').value = s.propFontSize
    if ($('setShowCount')) $('setShowCount').checked = s.showObjectCount
    updateNamePreview()
  }
  const updateNamePreview = () => {
    const el = $('setNamePreview')
    if (!el) return
    // 用表单当前值临时算一次预览，不改已保存的偏好
    const snap = localStorage.getItem('wy-poster-settings-v1')
    try {
      const f = readSetForm()
      saveSettings(f)
      el.textContent = buildFileName({ name: currentName, width: 1080, height: 608, scale: f.defaultScale, ext: 'png', kind: 'image' })
      const srcName = buildFileName({ name: currentName, width: 1080, height: 608, kind: 'source' })
      el.textContent += '  ·  ' + srcName
    } catch (_) { el.textContent = '—' }
    finally { if (snap == null) localStorage.removeItem('wy-poster-settings-v1'); else localStorage.setItem('wy-poster-settings-v1', snap) }
  }
  window.openSettings = () => {
    fillSetForm(loadSettings())
    $('maskSettings')?.classList.add('show')
  }
  window.saveAllSettings = () => {
    const f = readSetForm()
    saveSettings(f)
    applyTheme(f.theme)
    applySettings()
    showToast('设置已保存，下次打开仍然生效')
    hideSettings()
  }
  const hideSettings = () => $('maskSettings')?.classList.remove('show')
  window.resetAllSettings = () => {
    if (!confirm('恢复默认设置？这只会重置界面与导出偏好，不会删你的作品。')) return
    resetSettings()
    applyTheme('light')
    applySettings()
    fillSetForm(loadSettings())
    showToast('已恢复默认设置')
  }
  window.exportSettingsFile = () => {
    const s = loadSettings()
    const blob = new Blob([JSON.stringify(s, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = '梧焰·海报精修-设置.json'; document.body.appendChild(a); a.click(); a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1500)
    showToast('设置已导出到浏览器下载目录')
  }
  window.importSettingsFile = file => {
    const r = new FileReader()
    r.onload = () => {
      try {
        const obj = JSON.parse(r.result)
        saveSettings(obj)
        applyTheme(loadSettings().theme)
        applySettings()
        fillSetForm(loadSettings())
        showToast('设置已导入')
      } catch (e) { showToast('设置文件无法识别：' + e.message) }
    }
    r.readAsText(file)
  }
  window.clearLocalCache = () => {
    if (!confirm('清除本地缓存？将删除当前浏览器里的临时对话、旧模型配置和界面偏好；你账号里的作品不受影响。')) return
    const removed = clearLocalData()
    applyTheme('light'); applySettings(); fillSetForm(loadSettings())
    showToast('已清除本地缓存：' + (removed.length ? removed.join('、') : '没有需要清除的数据'))
  }
  $('setImportFile')?.addEventListener('change', e => {
    const f = e.target.files?.[0]
    if (f) window.importSettingsFile(f)
    e.target.value = ''
  })
  ;['setScale','setPrefix','setIncProject','setIncSize','setIncScale','setIncTime','setSep'].forEach(id => {
    $(id)?.addEventListener('change', updateNamePreview)
    $(id)?.addEventListener('input', updateNamePreview)
  })
  applySettings()

  // 1. 左侧导航：切换内容面板 + 每项接真实功能
  window.railGo = r => {
    document.querySelectorAll('.rail .ri').forEach(x => x.classList.toggle('on', x.dataset.r === r))
    const panelId = PANEL[r]
    if (panelId) {
      Object.values(PANEL).forEach(id => { const el = $(id); if (el) el.classList.toggle('hidden', id !== panelId) })
      const t = $('lpTitle'); if (t) t.textContent = PANEL_TITLE[r]
    }
    if (r === 'ai') { $('maskAI')?.classList.add('show'); return }
    if (r === 'works') { window.showWorks ? window.showWorks() : showToast('请先登录后再查看作品'); return }
    if (r === 'set') { window.openSettings && window.openSettings(); return }
  }

  // 2. 载入弹窗：走统一入口，保证名字/对象数/保存状态一起同步
  const origLoadAI = window.loadAIJson
  window.loadAIJson = () => {
    const raw = $('aiJson')?.value || ''
    try {
      const s = JSON.parse(raw)
      if (s.fabric && Array.isArray(s.fabric.objects)) { openSource(s, s.name); return }
    } catch (_) { /* 交给内核提示 */ }
    if (origLoadAI) origLoadAI()
    setTimeout(syncMeta, 200)
  }

  // 3. 导出：重写为按设置命名（内核 exportPNG 的文件名写死且默认值自引用，这里整体接管）
  //    renderFull 由内核提供， blob 下载自己实现，legacy.js 一行不动。
  const origExport = window.exportPNG
  window.exportPNG = fmt => {
    fmt = fmt === 'jpg' || fmt === 'jpeg' ? 'jpg' : 'png'
    if (!origExport) { showToast('导出功能不可用'); return }
    const m = parseInt($('mult')?.value, 10) || 2
    const data = p.renderFull(m, fmt)
    const ext = fmt === 'jpg' ? 'jpg' : 'png'
    const name = buildFileName({ name: currentName, width: 1080, height: 608, scale: m, ext, kind: 'image' })
    const bin = atob(data.split(',')[1])
    const bytes = new Uint8Array(bin.length)
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)
    const blob = new Blob([bytes], { type: fmt === 'jpg' ? 'image/jpeg' : 'image/png' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1500)
    showToast('已导出：' + name)
  }

  // 3b. 源文件导出同样按设置命名
  const origSaveSource = window.saveSource
  window.saveSource = () => {
    const src = p.buildSource()
    const name = buildFileName({ name: src.name || currentName, width: src.canvas.width, height: src.canvas.height, kind: 'source' })
    const blob = new Blob([JSON.stringify(src, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1500)
    if (typeof window.markSaved === 'function') window.markSaved()
    showToast('源文件已导出：' + name)
    void origSaveSource
  }

  // 4. 拖放 / 选择文件（legacy.js 负责真正载入，这里只同步元信息，避免重复 loadSource）
  bindJsonDrop($('stage'))
  bindJsonDrop($('dropHint'))
  const fileInput = $('srcfile')
  if (fileInput) {
    fileInput.addEventListener('change', e => {
      const f = e.target.files?.[0]
      if (!f) return
      const r = new FileReader()
      r.onload = () => {
        try {
          const s = JSON.parse(r.result)
          currentName = s.name || f.name.replace(/\.json$/i, '')
          setTimeout(() => { setMeta(s); markSaved() }, 220)
        } catch (_) { /* legacy.js 会提示解析失败 */ }
      }
      r.readAsText(f)
    })
  }

  // 5. 初始元信息用真实画布内容（旧版传 null，导致一直显示 0 个对象）
  const src0 = p.buildSource()
  currentName = src0.name || '未命名海报'
  setMeta(src0)
  markSaved()
  window.updateMultTip($('mult')?.value || 2)

  // 6. 画布增删对象时实时同步「N 个对象」
  p.canvas.on('object:added', syncMeta)
  p.canvas.on('object:removed', syncMeta)

  // 7. 属性面板空状态
  const props = $('props')
  if (props) {
    const empty = '<div class="props-empty"><span class="pe-ic">◇</span>在画布上选中一个元素<br>这里会显示它的文字、位置、颜色等属性</div>'
    const fill = () => { if (!props.innerHTML.trim()) props.innerHTML = empty }
    new MutationObserver(fill).observe(props, { childList: true, subtree: true })
    fill()
  }

  // 8. 视图路由
  window.addEventListener('hashchange', route)
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') $('authGate')?.classList.remove('show')
  })
  route()

  // 9. 界面自测：?uitest=1 覆盖新建/重命名/打开作品/登录门/文档路由
  if (/[?&]uitest=1/.test(location.search)) {
    location.hash = '#editor'
    setTimeout(() => {
      const R = []
      try {
        R.push('route_editor=' + ($('editorView')?.classList.contains('on') ? 'ok' : 'fail'))
        R.push('meta=' + ($('edMeta')?.textContent || 'none'))
        window.renameCurrent()
        R.push('rename_dialog=' + ($('maskRename')?.classList.contains('show') ? 'ok' : 'fail'))
        if ($('renameInput')) $('renameInput').value = '测试海报'
        window.confirmRename()
        R.push('rename=' + ($('editingName')?.textContent.includes('测试海报') ? 'ok' : 'fail'))
        window.newBlank()
        if ($('newName')) $('newName').value = '我的空白海报'
        window.confirmNewBlank()
        setTimeout(() => {
          const n = poster.canvas.getObjects().length
          R.push('blank_objects=' + n)
          R.push('blank=' + (n === 0 ? 'ok' : 'fail'))
          R.push('blank_name=' + ($('editingName')?.textContent.includes('我的空白海报') ? 'ok' : 'fail'))
          const src = { app:'poster-studio', version:2, name:'作品测试', canvas:{width:1080,height:608}, fabric:{version:'5.3.0',objects:[]} }
          window.openWorkSource(src, '作品测试')
          R.push('open_work=' + ($('editingName')?.textContent.includes('作品测试') ? 'ok' : 'fail'))
          window.openAuth && window.openAuth('login')
          R.push('auth_close=' + ($('authClose') ? 'ok' : 'fail'))
          R.push('auth_back=' + ($('authBack') ? 'ok' : 'fail'))
          $('authGate')?.classList.remove('show')
          location.hash = '#docs'
          setTimeout(() => {
            R.push('docs_view=' + ($('docsView') && $('docsView').style.display !== 'none' ? 'ok' : 'fail'))
            R.push('landing_hidden=' + ($('landingView')?.style.display === 'none' ? 'ok' : 'fail'))
            R.push('help_label=' + (($('btnHelp')?.textContent || '').includes('使用说明') ? 'ok' : 'fail'))
            R.push('mult_tip=' + ($('multTip')?.textContent || 'none'))
            document.body.setAttribute('data-uitest', R.join('|'))
            document.body.setAttribute('data-ready', '1')
            location.hash = '#editor'
          }, 250)
        }, 350)
      } catch (e) {
        document.body.setAttribute('data-uitest', 'ERR=' + e.message)
        document.body.setAttribute('data-ready', '1')
      }
    }, 900)
  }

  // 10. 主流程自测：?srctest=1
  if (/[?&]srctest=1/.test(location.search)) {
    setTimeout(() => {
      const R = []
      try {
        window.railGo('ai')
        R.push('rail_ai=' + ($('maskAI')?.classList.contains('show') ? 'ok' : 'fail'))
        const src = poster.buildSource()
        const n0 = (src.fabric?.objects || []).length
        R.push('source_objects=' + n0)
        $('aiJson').value = JSON.stringify(src)
        window.loadAIJson()
        setTimeout(() => {
          const n = window.__poster.canvas.getObjects().length
          R.push('canvas_objects=' + n)
          R.push('load=' + (n === n0 && n > 0 ? 'ok' : 'fail'))
          R.push('mask_closed=' + (!$('maskAI')?.classList.contains('show') ? 'ok' : 'fail'))
          R.push('meta=' + ($('edMeta')?.textContent || 'none'))
          document.body.setAttribute('data-srctest', R.join('|'))
          document.body.setAttribute('data-ready', '1')
        }, 700)
      } catch (e) {
        document.body.setAttribute('data-srctest', 'ERR=' + e.message)
        document.body.setAttribute('data-ready', '1')
      }
    }, 900)
  }

  // 11. 账户资料与界面文案自测：?profiletest=1
  // 验证陌生人视角：不出现邮箱数字串当昵称、头像有明确占位、返回首页是文字、保存是主动作。
  if (/[?&]profiletest=1/.test(location.search)) {
    location.hash = '#editor'
    setTimeout(() => {
      const R = []
      try {
        const box = $('accountBox')
        // 未登录：明确写「登录 / 注册」
        window.updateAccountUI && window.updateAccountUI(null)
        R.push('guest_login_btn=' + (/登录/.test(box.textContent) && /注册/.test(box.textContent) ? 'ok' : 'fail'))
        // 已登录但没设昵称：显示「设置昵称」引导，绝不把邮箱前缀当名字
        window.updateAccountUI && window.updateAccountUI({ id: 'u1', email: 'wuyan@example.com', display_name: '', avatar_data: '' })
        const t1 = box.textContent
        R.push('no_nickname_setup=' + (/设置昵称/.test(t1) ? 'ok' : 'fail'))
        R.push('no_email_as_name=' + (!/wuyan@/.test(t1) ? 'ok' : 'fail'))
        R.push('avatar_placeholder=' + (box.querySelector('.acct-av.av-empty') ? 'ok' : 'fail'))
        // 有昵称 + 头像：显示昵称与真实图片（示例一律用作者署名，不借用任何他人信息）
        const px = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=='
        window.updateAccountUI && window.updateAccountUI({ id: 'u1', email: 'wuyan@example.com', display_name: '梧焰', avatar_data: px })
        const t2 = box.textContent
        R.push('nickname_shown=' + (/梧焰/.test(t2) ? 'ok' : 'fail'))
        R.push('avatar_img=' + (box.querySelector('img.acct-av') ? 'ok' : 'fail'))
        R.push('menu_profile=' + (/个人资料/.test(t2) ? 'ok' : 'fail'))
        R.push('menu_save_label=' + (/保存到我的作品/.test(t2) ? 'ok' : 'fail'))
        // 个人资料弹窗与字段齐全
        R.push('profile_dialog=' + ($('maskProfile') ? 'ok' : 'fail'))
        R.push('profile_fields=' + ($('profileName') && $('profileEmail') && $('avatarFile') && $('profileSave') ? 'ok' : 'fail'))
        // 顶栏文案：返回首页不带箭头、蓝底白字，保存是主动作，不再出现 WY 缩写
        const bh = document.querySelector('button.brand-home')
        R.push('back_home_label=' + (bh && bh.textContent.trim() === '返回首页' ? 'ok' : 'fail'))
        const bhs = bh && getComputedStyle(bh)
        R.push('back_home_blue=' + (bhs && bhs.backgroundColor === 'rgb(47, 107, 223)' ? 'ok' : 'fail'))
        R.push('back_home_white=' + (bhs && bhs.color === 'rgb(255, 255, 255)' ? 'ok' : 'fail'))
        R.push('save_action=' + (/保存到我的作品/.test(document.querySelector('button.save-state')?.textContent || '') ? 'ok' : 'fail'))
        R.push('no_wy_abbr=' + (!/WY/.test(document.getElementById('editorView').textContent) ? 'ok' : 'fail'))
        document.body.setAttribute('data-profiletest', R.join('|'))
        document.body.setAttribute('data-ready', '1')
        // 截图专用：展示「个人资料」弹窗的实际样子，不影响上面的自测断言
        if (/[?&]profileshot=1/.test(location.search)) {
          $('maskProfile')?.classList.add('show')
          if ($('profileName')) $('profileName').value = '梧焰'
          if ($('profileEmail')) $('profileEmail').textContent = 'wuyan@example.com'
          if ($('profileAv')) $('profileAv').innerHTML = '<span class="profile-av-img av-empty" style="background:var(--accent);color:#fff;font-size:24px;font-weight:700">梧</span>'
        }
      } catch (e) {
        document.body.setAttribute('data-profiletest', 'ERR=' + e.message)
        document.body.setAttribute('data-ready', '1')
      }
    }, 900)
  }

  // 11b. 设置自测：?settingstest=1 验证偏好真实生效、文件名规范、存储说明
  if (/[?&]settingstest=1/.test(location.search)) {
    location.hash = '#editor'
    setTimeout(() => {
      const R = []
      try {
        const s = loadSettings()
        R.push('settings_api=' + (s && typeof s.defaultScale === 'string' ? 'ok' : 'fail'))
        saveSettings({ namePrefix: '梧焰', nameIncludeProject: true, nameIncludeSize: true, nameIncludeScale: true, nameIncludeTime: true, nameSeparator: '_', defaultScale: '3' })
        const n1 = buildFileName({ name: 'Java组海报', width: 1080, height: 608, scale: 3, ext: 'png', kind: 'image' })
        const n2 = buildFileName({ name: 'Java组海报', width: 1080, height: 608, kind: 'source' })
        R.push('name_image=' + (/^梧焰_Java组海报_1080x608_3x_\d{8}-\d{4}\.png$/.test(n1) ? 'ok' : 'fail:' + n1))
        R.push('name_source=' + (/^梧焰_Java组海报_1080x608_\d{8}-\d{4}\.源文件\.json$/.test(n2) ? 'ok' : 'fail:' + n2))
        const s2 = loadSettings()
        R.push('persist=' + (s2.namePrefix === '梧焰' ? 'ok' : 'fail'))
        window.openSettings && window.openSettings()
        R.push('dialog_open=' + ($('maskSettings')?.classList.contains('show') ? 'ok' : 'fail'))
        R.push('form_fields=' + (['setScale','setPrefix','setIncProject','setIncSize','setIncScale','setIncTime','setSep','setNewName','setNewBg','setTheme','setPropFont','setShowCount'].every(id => $(id)) ? 'ok' : 'fail'))
        R.push('storage_note=' + (/下载/.test($('maskSettings')?.textContent || '') ? 'ok' : 'fail'))
        R.push('glow_css=' + (Array.from(document.styleSheets).some(ss => { try { return Array.from(ss.cssRules).some(r => /--glow/.test(r.cssText)) } catch (_) { return false } }) ? 'ok' : 'fail'))
        window.saveAllSettings && window.saveAllSettings()
        R.push('dialog_saved=' + (!$('maskSettings')?.classList.contains('show') ? 'ok' : 'fail'))
        applySettings()
        R.push('scale_applied=' + ($('mult')?.value === '3' ? 'ok' : 'fail'))
        resetSettings(); applySettings(); applyTheme('light')
        document.body.setAttribute('data-settingstest', R.join('|'))
        document.body.setAttribute('data-ready', '1')
        // 截图专用：展示设置面板的实际样子，不影响断言
        if (/[?&]settingshot=1/.test(location.search)) {
          saveSettings({ namePrefix:'梧焰', nameIncludeProject:true, nameIncludeSize:true, nameIncludeScale:true, nameIncludeTime:true, nameSeparator:'_', defaultScale:'2', newDefaultName:'未命名海报', newDefaultBg:'#ffffff', theme:'light', propFontSize:'13', showObjectCount:true })
          window.openSettings && window.openSettings()
        }
      } catch (e) {
        document.body.setAttribute('data-settingstest', 'ERR=' + e.message)
        document.body.setAttribute('data-ready', '1')
      }
    }, 900)
  }

  // 12. 产品起源自测：?origintest=1 首页与文档页都必须前置这段核心叙事
  if (/[?&]origintest=1/.test(location.search)) {
    location.hash = '#/'
    setTimeout(() => {
      const R = []
      const KEY = '策略是：用 AI 帮忙解决初版需要的想象力问题（人的难点），然后人来控制具体的实现以及修饰完善工作（人的痛点，AI 生成不如意）'
      const Q1 = '问题不在于“能不能生成”，而在于“生成之后能不能改”'
      const Q2 = 'Agent 负责初版的想象力，人负责修饰与完善'
      try {
        const home = $('landingView')?.textContent || ''
        R.push('origin_section=' + ($('sec-origin') ? 'ok' : 'fail'))
        R.push('origin_title=' + (/AI 出初稿，人做定稿/.test(home) ? 'ok' : 'fail'))
        R.push('origin_strategy=' + (home.includes(KEY) ? 'ok' : 'fail'))
        R.push('origin_story=' + (home.includes(Q1) && home.includes(Q2) ? 'ok' : 'fail'))
        R.push('origin_nav=' + (Array.from(document.querySelectorAll('.sn-links button')).some(b => b.textContent.trim() === '起源') ? 'ok' : 'fail'))
        location.hash = '#docs'
        setTimeout(() => {
          const doc = $('docsBody')?.textContent || ''
          R.push('doc_origin=' + (!!$('docsBody')?.querySelector('#doc-origin') ? 'ok' : 'fail'))
          R.push('doc_strategy=' + (doc.includes(KEY) ? 'ok' : 'fail'))
          R.push('doc_story=' + (doc.includes(Q1) && doc.includes(Q2) ? 'ok' : 'fail'))
          document.body.setAttribute('data-origintest', R.join('|'))
          document.body.setAttribute('data-ready', '1')
        }, 350)
      } catch (e) {
        document.body.setAttribute('data-origintest', 'ERR=' + e.message)
        document.body.setAttribute('data-ready', '1')
      }
    }, 900)
  }
}
