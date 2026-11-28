/* 主题切换：顶层 html[data-theme] + CSS 变量，选择存 localStorage */
const KEY = 'wy-poster-theme'

export const THEMES = [
  { id: 'light', label: '☀ 明亮蓝白', icon: '☀' },
  { id: 'dark', label: '☾ 深色护眼', icon: '☾' }
]

export function currentTheme() {
  const saved = localStorage.getItem(KEY)
  return THEMES.some(t => t.id === saved) ? saved : 'light'
}

export function applyTheme(id) {
  const theme = THEMES.some(t => t.id === id) ? id : 'light'
  document.documentElement.dataset.theme = theme
  localStorage.setItem(KEY, theme)
  updateMenu()
  return theme
}

export function nextTheme() {
  const list = THEMES.map(t => t.id)
  return applyTheme(list[(list.indexOf(currentTheme()) + 1) % list.length])
}

function updateMenu() {
  const cur = currentTheme()
  document.querySelectorAll('.theme-menu button').forEach(b => {
    b.classList.toggle('on', b.dataset.theme === cur)
  })
  const btn = document.querySelector('.theme-btn .ico')
  if (btn) btn.textContent = THEMES.find(t => t.id === cur)?.icon || '☀'
}

export function initTheme() {
  document.documentElement.dataset.theme = currentTheme()
  document.addEventListener('click', () => {
    document.querySelector('.theme-menu')?.classList.remove('show')
  })
  // 按钮点击由模板内联 onclick（toggleThemeMenu / setTheme）处理，这里只做菜单外点击关闭
  updateMenu()
}
