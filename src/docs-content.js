// 产品文档视图内容（与工作区根目录 wy-poster-产品文档.md 对应）
export const DOCS_TOC = [
  { id: 'doc-origin',   title: '核心与起点' },
  { id: 'doc-pipeline', title: '完整工作流程' },
  { id: 'doc-skill',    title: '源文件 Skill' },
  { id: 'doc-start',    title: '快速开始' },
  { id: 'doc-ways',     title: '两种工作方式' },
  { id: 'doc-protocol', title: '源文件协议 v2' },
  { id: 'doc-editor',   title: '编辑器功能' },
  { id: 'doc-save',     title: '命名、保存与作品' },
  { id: 'doc-export',   title: '导出与清晰度' },
  { id: 'doc-settings', title: '设置与文件存储' },
  { id: 'doc-account',  title: '账号与登录' },
  { id: 'doc-ux',       title: '界面设计规范' },
  { id: 'doc-arch',     title: '技术架构与部署' },
  { id: 'doc-api',      title: '后端接口' },
  { id: 'doc-boundary', title: '边界与后续版本' }
]

export const DOCS_HTML = `
<section id="doc-origin">
  <h2>AI 出初稿，人做定稿</h2>
  <p class="doc-origin-strategy"><strong>策略是：用 AI 帮忙解决初版需要的想象力问题（人的难点），然后人来控制具体的实现以及修饰完善工作（人的痛点，AI 生成不如意）</strong></p>
  <blockquote class="doc-origin-quote">
    <p><strong>一张海报卡住的地方，往往只有两处：想不出来，和改不到位。</strong></p>
    <p>我在 WorkBuddy 里做课程宣传海报时发现，模型已经能给出框架和基础——它替你跨过了「从无到有」那道坎。但文字、排版、细节始终差一口气，而这一口气，只有人能补。问题不在于“能不能生成”，而在于“生成之后能不能改”。</p>
    <p>所以把链路拆开，各接一半：Agent 负责初版的想象力，人负责修饰与完善。AI 给出的是可能，人给出的是判断——起点在 AI，落点在人。这个工具做的，就是把两者接起来：接收 Agent 生成的源文件，把每个文字、形状、图片都变成可编辑对象，让你接着判断和收尾，不必从空白跟灵感较劲，也不必对着一张改不动的图将就。</p>
  </blockquote>
  <p class="doc-origin-sign">—— 梧焰</p>
</section>

<section id="doc-pipeline">
  <h2>完整工作流程</h2>
  <p>这是一整套流程，三段连起来才算跑通。<b>接入 Skill → 生成匹配的源文件 → 传入海报精修工具编辑</b>。缺任何一段，都会掉回"生成一堆改不动的图"的老问题。</p>
  <ol>
    <li><b>接入 Skill</b>：在 WorkBuddy 里安装 <code>wy-poster-source</code>。它把协议规范、版式骨架、字段约束和校验脚本固化下来。</li>
    <li><b>生成匹配的源文件</b>：告诉 Skill 海报主题与文案，它输出严格符合协议 v2 的 <code>.json</code>，并通过校验脚本检查后才交付。</li>
    <li><b>传入编辑器精修</b>：打开 <code>/#editor</code>，用「打开源文件」、拖拽或粘贴载入，逐个元素修改后导出 PNG / JPG。</li>
  </ol>
  <p><b>为什么 Skill 是核心：</b>它的质量直接决定后面要改多少。没有它，Agent 生成的 JSON 格式各异、字段缺失、中文换行丢失，人接到手要大改；有了它，初稿从一开始就是能载入、能编辑的正确结构，人只做判断与收尾——这正是"AI 出初稿，人做定稿"落到工程上的样子。</p>
</section>

<section id="doc-skill">
  <h2>源文件 Skill 使用说明</h2>
  <h3>安装</h3>
  <p>把 <code>wy-poster-source</code> 放进 WorkBuddy 的用户级技能目录 <code>~/.workbuddy/skills/wy-poster-source/</code>，重启会话后自动可用。目录结构：</p>
  <pre><code>wy-poster-source/
├── SKILL.md                 触发条件与生成纪律
├── references/
│   ├── protocol.md          协议 v2 完整字段说明
│   └── layout-patterns.md   三套版式骨架与坐标
├── scripts/
│   └── validate_source.py   生成后必跑的校验脚本
└── assets/
    └── starter-source.json  最小可用骨架</code></pre>
  <h3>怎么用</h3>
  <p>直接对 WorkBuddy 说要做海报并给出主题、文案、风格，例如"用海报精修 Skill 做一张 Java 组课程宣传海报，主标题……"。Skill 会确认信息、选版式、生成 JSON、跑校验，通过后保存为 <code>海报名-源文件.json</code>，并告诉你怎么传入编辑器。</p>
  <h3>它守住的纪律</h3>
  <ul>
    <li>画布固定 1080 × 608，所有对象落在画布内，每个对象都有可读的中文图层名。</li>
    <li>中文文字一律用 <code>textbox</code> 且带 <code>splitByGrapheme: true</code>，保存后换行不丢。</li>
    <li>用户给的文案逐字保留，不改写、不扩写；字号形成主次层级。</li>
    <li>不用 base64 内嵌大图，避免源文件膨胀；配图用占位块标注，留给人上传。</li>
    <li>交付前跑 <code>validate_source.py</code>，拦住缺字段、越界、中文换行、大图四类问题。</li>
  </ul>
  <p>校验脚本用法：<code>python scripts/validate_source.py 源文件.json</code>，输出 <code>PASS</code> 才算合格。脚本实测能拦住缺 <code>name</code>、中文缺换行标记、对象越界这三类典型错误。</p>
</section>

<section id="doc-start">
  <h2>快速开始</h2>
  <p>打开应用首页，点「<b>立即开始</b>」直接进入编辑器，<b>无需注册登录</b>即可载入源文件、精修、导出。</p>
  <ol>
    <li><b>载入已有源文件</b>：点顶栏「打开源文件」选择 <code>.json</code>，或把文件拖到画布，或把整段 JSON 粘进「载入」弹窗。</li>
    <li><b>从空白开始</b>：点顶栏「＋ 新建」，填写名称与背景色，得到一张空白画布，再从左侧「插入」添加元素。</li>
    <li><b>导出成品</b>：画布上方选导出清晰度，点 PNG / JPG；或点顶栏「导出 ▾」。</li>
  </ol>
  <p>编辑器视图的地址是 <code>#editor</code>，介绍首页是 <code>#/</code>，本文档是 <code>#docs</code>。三个视图共用同一份画布，切换不会丢失当前编辑内容。</p>
</section>

<section id="doc-ways">
  <h2>两种工作方式</h2>
  <h3>方式 A · Skill 生成源文件 → 载入精修 → 导出</h3>
  <p>当前版本的主流程。生成这一步交给 WorkBuddy 的 <code>wy-poster-source</code> Skill：它按源文件协议 v2 输出并通过校验的 <code>.json</code>，应用负责把这份 JSON 变成画布上的可编辑对象。生成与修改解耦，模型 Key 只留在服务器，前端不参与调用。详见「完整工作流程」与「源文件 Skill」两节。</p>
  <h3>方式 B · 新建空白画布 → 自己设计 → 导出</h3>
  <p>不载入任何源文件，点「＋ 新建」得到空白画布（当前固定 1080 × 608 横版），从左侧「插入」面板添加文字、形状、图片，用「图层」「编辑」面板排版，像 PS 一样从零设计。</p>
</section>

<section id="doc-protocol">
  <h2>源文件协议 v2</h2>
  <p>源文件是一个 JSON 对象，描述画布尺寸与 Fabric 对象数组。顶层结构：</p>
  <pre><code>{
  "app": "poster-studio",
  "version": 2,
  "name": "海报名称",
  "canvas": { "width": 1080, "height": 608 },
  "fabric": {
    "version": "5.3.0",
    "background": "#FFFFFF",
    "objects": [ /* Fabric 对象数组 */ ]
  }
}</code></pre>
  <ul>
    <li><code>name</code> 会用于作品名、导出文件名和源文件名。</li>
    <li><code>fabric.objects</code> 里每个元素都是独立对象，含 <code>type / left / top / width / height / fill / name</code> 等字段。</li>
    <li>编辑器给 Fabric 的 <code>toObject</code> 打了补丁，额外保留 <code>name / selectable / splitByGrapheme / lock*</code> 等属性，保证保存后图层名与中文换行不丢失。</li>
    <li>载入方式有三种：选择文件、拖到画布、粘贴整段 JSON；三种都会同步顶栏的文件名与对象数。</li>
  </ul>
</section>

<section id="doc-editor">
  <h2>编辑器功能</h2>
  <table>
    <tr><th>区域</th><th>能做什么</th></tr>
    <tr><td>顶栏</td><td>返回首页、重命名、保存到我的作品、＋ 新建、打开源文件、更多、导出、账户区</td></tr>
    <tr><td>图层</td><td>列出所有对象、选中、显隐、锁定、上移下移</td></tr>
    <tr><td>插入</td><td>文字、矩形 / 圆形 / 三角 / 椭圆 / 直线 / 多边形；上传图片、圆形头像、替换选中对象、品牌头像、剪贴板粘贴</td></tr>
    <tr><td>编辑</td><td>撤销 / 重做、复制粘贴、原地复制、编组解组、删除、八种对齐与分布、置于顶 / 底层</td></tr>
    <tr><td>素材 / 背景</td><td>新建空白、载入源文件、本地素材；画布底色与预设</td></tr>
    <tr><td>属性面板</td><td>名称、位置、宽高、旋转、透明度、文字内容与字号字重字体颜色对齐行高字距、描边与阴影、图片裁剪（不裁剪 / 圆形 / 圆角）与亮度对比度饱和度模糊锐化等滤镜</td></tr>
  </table>
  <p>快捷键：<code>Ctrl+Z / Y</code> 撤销重做，<code>Ctrl+C / V</code> 复制粘贴，<code>Ctrl+D</code> 原地复制，<code>Ctrl+G</code> 编组（加 Shift 解组），<code>Delete</code> 删除，方向键微调 1px（Shift 为 10px），<code>Esc</code> 关闭弹窗或登录门。</p>
</section>

<section id="doc-save">
  <h2>命名、保存与作品</h2>
  <ul>
    <li><b>重命名</b>：点顶栏文件名（例如「正在编辑：未命名海报」）即可改名，名字会同步到保存、导出与源文件名。</li>
    <li><b>保存到我的作品</b>：顶栏的主动作按钮，旁边小字显示「已保存 / 未保存修改」。点击后把当前画布存到账号下（需登录）。</li>
    <li><b>更多菜单</b>：也能从「更多 ▾」或账户下拉进入保存、我的作品、导出源文件 JSON、使用说明、主题。</li>
    <li><b>我的作品</b>：列表里可「打开编辑」把作品载回画布，或删除。</li>
    <li><b>导出源文件 JSON</b>：「更多 ▾」里，把当前画布下载成 <code>.json</code> 存到本地，不依赖账号。</li>
  </ul>
  <p>不登录时，载入、精修、导出、保存源文件全部可用；只有云端作品相关操作需要登录。</p>
</section>

<section id="doc-export">
  <h2>导出与清晰度</h2>
  <p>画布上方工具条选择导出清晰度，含义是输出图片相对画布尺寸的倍率：</p>
  <table>
    <tr><th>选项</th><th>输出尺寸（1080 × 608 画布）</th><th>用途</th></tr>
    <tr><td>1× 标清</td><td>1080 × 608</td><td>快速预览</td></tr>
    <tr><td>2× 高清（推荐）</td><td>2160 × 1216</td><td>公众号 / 社媒发布</td></tr>
    <tr><td>3× 超清</td><td>3240 × 1824</td><td>大图展示</td></tr>
    <tr><td>4× 印刷级</td><td>4320 × 2432</td><td>印刷物料</td></tr>
  </table>
  <p>工具条右侧的提示文字会实时显示当前倍率对应的像素尺寸。导出格式 PNG（无损）或 JPG（体积小）。文件名按设置在「设置 → 导出与文件命名」里配置，默认形如 <code>项目名_1080x608_2x_20261127-2310.png</code>。</p>
</section>

<section id="doc-settings">
  <h2>设置与文件存储</h2>
  <p>编辑器左侧「设置」或顶栏「更多 ▾」里的主题选项可打开设置面板。所有设置只保存在<b>当前浏览器</b>，不影响别人的电脑，也不需要登录。</p>
  <h3>设置项</h3>
  <ul>
    <li><b>导出与文件命名</b>：默认清晰度、文件名前缀、文件名包含哪些段（项目名 / 画布尺寸 / 导出倍数 / 日期时间）、分隔符。面板底部实时预览生成的文件名。</li>
    <li><b>新建空白海报</b>：默认名称与默认背景色。画布尺寸当前固定 1080 × 608。</li>
    <li><b>界面</b>：主题（明亮 / 深色）、属性面板字号、状态栏是否显示对象数。</li>
    <li><b>本地数据</b>：导出设置、导入设置、恢复默认、清除本地缓存。清除缓存只删当前浏览器里的临时对话、旧配置与偏好，不会删账号里的作品。</li>
  </ul>
  <h3>文件都存在哪里</h3>
  <p><b>导出的图片和源文件</b>保存到浏览器的「下载」文件夹。这是浏览器的安全规定，网页不能自己指定别的文件夹；想改位置，请在 Chrome / Edge → 右上角「⋯」→ 设置 → 下载内容 → 位置 中修改。</p>
  <p><b>「我的作品」</b>登录后存在服务器 PostgreSQL，按账号隔离，换设备登录仍能看到。<b>本地偏好</b>（本节设置）只存在当前浏览器。</p>
</section>

<section id="doc-account">
  <h2>账号与登录</h2>
  <p>右上角账户区：未登录显示「登录 / 注册」；登录后显示<b>你设置的头像和昵称</b>，点击展开账户菜单，里面有「个人资料 · 设置昵称与头像」「我的作品」「保存到我的作品」「退出登录」。</p>
  <p><b>设置昵称和头像</b>：登录后点账户区 →「个人资料 · 设置昵称与头像」→ 上传图片（自动裁成正方形并压缩到 160 × 160）→ 填昵称 →「保存资料」。昵称最多 24 个字，留空会显示「设置昵称」引导；邮箱是登录账号，暂不支持自助修改。头像存服务器数据库，换设备登录仍在。</p>
  <p>没设昵称时界面显示「设置昵称」四个字，<b>不会把邮箱前缀或数字 ID 当昵称展示</b>。</p>
  <p>登录弹窗可随时关闭：点右上角 ✕、点「← 返回，不登录继续使用编辑器」、点遮罩空白处，或按 <code>Esc</code>。登录不会中断当前编辑。</p>
  <p><b>当前登录方式为邮箱 + 密码</b>（密码 bcrypt 12 轮哈希，JWT 有效期 7 天）。手机号 / 验证码登录需要接入短信服务商，属于后续版本，当前未启用。</p>
</section>

<section id="doc-ux">
  <h2>界面设计规范</h2>
  <p>本产品按「第一次使用的陌生人也能看懂」来设计界面，规则如下：</p>
  <table>
    <tr><th>规则</th><th>在本产品的落地</th></tr>
    <tr><td>操作用文字，不用缩写代替动作</td><td>左上角是「返回首页」文字按钮，不用 <code>WY</code> 之类的缩写方块让人猜</td></tr>
    <tr><td>不用内部 ID 充当用户可见信息</td><td>账户区显示昵称；没设昵称就写「设置昵称」，绝不显示邮箱前缀或数字串</td></tr>
    <tr><td>主动作与状态分开</td><td>「保存到我的作品 · 已保存」：前半句是点它做什么，后半句是目前状态</td></tr>
    <tr><td>不用图标单独承担含义</td><td>导航图标旁边都有文字；头像有明确人形占位；菜单项都是完整句子</td></tr>
    <tr><td>不把面向开发者的说明暴露给用户</td><td>登录弹窗只说账号用途；「短信服务尚未接入」这类内部事实只写在技术文档里</td></tr>
    <tr><td>菜单可点开，不只靠悬停</td><td>账户菜单点击 ▾ 展开，触屏设备同样可用；弹窗都支持 ✕ / 取消 / <code>Esc</code></td></tr>
    <tr><td>给控件可访问标签</td><td>按钮 <code>title</code>、输入框 <code>aria-label</code>、头像 <code>alt</code> 都写清用途</td></tr>
  </table>
  <p>浏览器自测：<code>?uitest=1</code> 覆盖新建 / 重命名 / 打开作品 / 登录门 / 文档路由；<code>?profiletest=1</code> 覆盖账户区文案、头像占位与图片、个人资料字段、返回首页与保存按钮文案。</p>
</section>

<section id="doc-arch">
  <h2>技术架构与部署</h2>
  <table>
    <tr><th>层</th><th>选型</th></tr>
    <tr><td>前端</td><td>Vue 3.5 + Vite 6，三个视图（首页 / 文档 / 编辑器）共用一份常驻画布</td></tr>
    <tr><td>编辑器</td><td>Fabric.js 5.1，内核 <code>src/editor/legacy.js</code> 由旧单文件机械抽取，界面增强放在 <code>src/editor-ui.js</code></td></tr>
    <tr><td>后端</td><td>Express 4，生产同进程托管 <code>dist</code>，SPA fallback 排除 <code>/api/</code></td></tr>
    <tr><td>数据库</td><td>PostgreSQL，三表 <code>users / works / conversations</code>；<code>users</code> 含 <code>display_name / avatar_data</code> 用于昵称与头像；作品源文件与消息存 JSONB</td></tr>
    <tr><td>鉴权</td><td>JWT 7 天 + bcryptjs 12 轮；按用户 8 次/分钟限流</td></tr>
  </table>
  <p>在线演示：<a href="http://101.132.35.111/wy-poster/" target="_blank" rel="noopener">101.132.35.111/wy-poster/</a>。</p>
  <p>本地开发：<code>npm run dev:all</code>（前端 5188 + 后端 5189）。生产部署：<code>npm run build</code> 后用静态服务器托管 <code>dist/</code>（需支持 SPA fallback，并排除 <code>/api/</code>），后端单独跑 <code>server/index.js</code>。打包时<b>绝不能把 .env 打进去</b>，只带上 <code>.env.example</code>。表结构变更在 <code>schema.sql</code> 里用 <code>ALTER TABLE ... ADD COLUMN IF NOT EXISTS</code>，进程启动时自动执行、幂等，无需手工 SQL。</p>
  <p>模型 Key 只存服务器 <code>.env</code>：<code>MODEL_BASE_URL / MODEL_API_KEY / MODEL_NAME</code>，<code>/api/generate/status</code> 只返回是否配置与模型名，不返回 Key。</p>
</section>

<section id="doc-api">
  <h2>后端接口</h2>
  <table>
    <tr><th>接口</th><th>说明</th><th>鉴权</th></tr>
    <tr><td><code>GET /api/health</code></td><td>健康检查</td><td>无</td></tr>
    <tr><td><code>POST /api/auth/register</code> / <code>login</code></td><td>注册（可带 <code>display_name</code>）/ 登录，返回 JWT 与公开资料</td><td>无</td></tr>
    <tr><td><code>GET /api/auth/me</code></td><td>当前账号信息：id / email / display_name / avatar_data</td><td>Bearer</td></tr>
    <tr><td><code>PATCH /api/auth/profile</code></td><td>设置昵称（≤24 字）与头像（dataURL，≤300000 字符；传空串移除）</td><td>Bearer</td></tr>
    <tr><td><code>GET /api/generate/status</code></td><td>服务端模型配置状态（不含 Key）</td><td>Bearer</td></tr>
    <tr><td><code>POST /api/generate</code></td><td>服务端代理调用模型（后续版本用）</td><td>Bearer</td></tr>
    <tr><td><code>GET/POST /api/works</code>、<code>GET/DELETE /api/works/:id</code></td><td>作品列表 / 保存 / 读取 / 删除</td><td>Bearer</td></tr>
    <tr><td><code>GET/POST /api/conversations</code></td><td>会话同步</td><td>Bearer</td></tr>
  </table>
</section>

<section id="doc-boundary">
  <h2>边界与后续版本</h2>
  <ul>
    <li><b>当前版本不做应用内直接生成</b>。生成交给 WorkBuddy，应用只负责载入与精修；应用内生成排在后续版本。</li>
    <li>新建空白画布当前固定 1080 × 608，自定义画布尺寸排在后续版本。</li>
    <li>头像上传与昵称编辑已支持；手机号 + 验证码登录需要短信服务商，当前未启用。</li>
    <li>Pinia / Vue Router 已安装但未启用，Redis 限流未接入（多实例部署时需要）。</li>
  </ul>
  <p>部署、配置与完整说明见仓库根目录的 <code>README.md</code>。</p>
</section>
`
