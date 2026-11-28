<template>
<div>
<!-- ============ 产品介绍首页（默认视图） ============ -->
<div id="landingView" class="site">
  <div class="site-notice">
    <span class="sn-tag">NEW</span>
    <span>wy-poster 当前版本：<b>WorkBuddy 生成源文件 → 载入精修 → 导出成品</b>，也支持从空白画布自己设计</span>
    <button onclick="goDocs()">查看文档 →</button>
  </div>
  <header class="site-nav">
    <div class="sn-brand" onclick="goHome()" title="回到产品首页"><img class="sn-logo" :src="brandIcon" alt="海报精修"><span>梧焰·海报精修</span></div>
    <nav class="sn-links">
      <button onclick="document.getElementById('sec-origin').scrollIntoView({behavior:'smooth'})">起源</button>
      <button onclick="document.getElementById('sec-pipeline').scrollIntoView({behavior:'smooth'})">完整流程</button>
      <button onclick="document.getElementById('sec-features').scrollIntoView({behavior:'smooth'})">产品</button>
      <button onclick="document.getElementById('sec-flow').scrollIntoView({behavior:'smooth'})">功能</button>
      <button onclick="goDocs()">文档</button>
      <button onclick="document.getElementById('sec-faq').scrollIntoView({behavior:'smooth'})">常见问题</button>
    </nav>
    <div class="sn-actions">
      <button class="sn-ghost" onclick="goDocs()">文档</button>
      <button class="sn-primary" onclick="goEditor()">立即开始 →</button>
    </div>
  </header>

  <section class="hero">
    <div class="hero-inner">
      <div class="hero-copy">
        <div class="hero-kicker">源文件协议 v2 · 对象化编辑 · 本地可用</div>
        <h1>把海报做成<br><em>可编辑的源文件</em></h1>
        <p class="hero-sub">一张好海报卡在两处：想不出来，和改不到位。前者交给 AI，后者交给你。WorkBuddy 生成源文件 JSON，载入后每个文字、形状、图片都能单独改；也可以从一张空白画布开始，像 PS 一样自己设计。</p>
        <div class="hero-btns">
          <button class="hero-primary" onclick="goEditor()">立即开始</button>
          <button class="hero-ghost" onclick="goDocs()">查看文档</button>
        </div>
        <div class="hero-note">当前版本的应用内直接生成留到后续版本 · 编辑器无需登录即可使用</div>
      </div>
      <div class="hero-visual">
        <div class="hv-window">
          <div class="hv-bar"><span class="hv-dots"><i></i><i></i><i></i></span><span>梧焰·海报精修 / 正在编辑</span></div>
          <div class="hv-body">
            <div class="hv-rail"><span>☰</span><span>＋</span><span>✎</span><span>▣</span></div>
            <div class="hv-panel"><b>插入</b><span>＋ 添加文字</span><span>矩形 · 圆形 · 三角</span><span>上传图片 · 圆形头像</span></div>
            <div class="hv-canvas">
              <div class="hv-poster">
                <div class="hv-badge">梧</div>
                <div class="hv-title">Java 组</div>
                <div class="hv-sub">从零到国奖</div>
                <div class="hv-cards"><span>01<br>1 个判断</span><span>02<br>1 条捷径</span><span>03<br>3+8天</span><span>04<br>3 个层次</span></div>
              </div>
            </div>
            <div class="hv-props"><b>属性</b><span>X / Y / 宽 / 高</span><span>字号 · 颜色</span><span>旋转 · 透明</span></div>
          </div>
        </div>
        <div class="hv-caption">一条顶栏 · 窄图标导航 · 内容面板 · 大画布 · 属性面板</div>
      </div>
    </div>
  </section>

  <!-- ============ 项目的核心，也是起点：这段直接讲核心，不定义产品 ============ -->
  <section id="sec-origin" class="site-origin">
    <div class="origin-inner">
      <div class="origin-kicker">项目的核心，也是起点</div>
      <h2>AI 出初稿，人做定稿</h2>
      <p class="origin-strategy"><strong>策略是：用 AI 帮忙解决初版需要的想象力问题（人的难点），然后人来控制具体的实现以及修饰完善工作（人的痛点，AI 生成不如意）</strong></p>
      <blockquote class="origin-quote">
        <p><strong>一张海报卡住的地方，往往只有两处：想不出来，和改不到位。</strong></p>
        <p>我在 WorkBuddy 里做课程宣传海报时发现，模型已经能给出框架和基础——它替你跨过了「从无到有」那道坎。但文字、排版、细节始终差一口气，而这一口气，只有人能补。问题不在于“能不能生成”，而在于“生成之后能不能改”。</p>
        <p>所以把链路拆开，各接一半：Agent 负责初版的想象力，人负责修饰与完善。AI 给出的是可能，人给出的是判断——起点在 AI，落点在人。这个工具做的，就是把两者接起来：接收 Agent 生成的源文件，把每个文字、形状、图片都变成可编辑对象，让你接着判断和收尾，不必从空白跟灵感较劲，也不必对着一张改不动的图将就。</p>
      </blockquote>
      <div class="origin-sign">—— 梧焰</div>
    </div>
  </section>

  <section id="sec-pipeline" class="site-section pipeline">
    <div class="sec-head"><span class="sec-kicker">完整流程 · 一次跑通</span><h2>接入 Skill → 生成源文件 → 传入精修</h2><p>三步连起来，才是这个项目真正的用法。生成端做得越好，后面人要改的就越少。</p></div>
    <div class="pipeline-steps">
      <div class="pipe-step"><span class="pipe-num">01</span><h3>接入 Skill</h3><p>在 WorkBuddy 里装好 <code>wy-poster-source</code>。它把协议、版式、校验都固化下来，决定初稿质量——这是整条链里最关键的一环。</p></div>
      <div class="pipe-arrow">→</div>
      <div class="pipe-step"><span class="pipe-num">02</span><h3>生成匹配的源文件</h3><p>告诉它海报主题与文案，生成严格符合协议 v2 的 <code>.json</code>，脚本校验通过后才交付，载入即能用。</p></div>
      <div class="pipe-arrow">→</div>
      <div class="pipe-step"><span class="pipe-num">03</span><h3>传入海报精修工具</h3><p>把 JSON 拖进编辑器或粘贴载入，逐个元素改文字、换图、调色，导出 PNG / JPG。AI 出初稿，人做定稿。</p></div>
    </div>
    <div class="pipeline-note"><b>为什么要有这个 Skill：</b>没有它，Agent 生成的 JSON 格式各异，载入后要大改；有了它，版式和字段从一开始就是对的，人只做判断与收尾。</div>
  </section>

  <section class="site-stats">
    <div><b>1080 × 608</b><span>默认横版海报画布</span></div>
    <div><b>源文件协议 v2</b><span>JSON 描述，任意元素可增删改</span></div>
    <div><b>1× – 4×</b><span>PNG / JPG 高清导出</span></div>
    <div><b>对象化编辑</b><span>文字 / 形状 / 图片 / 图层 / 滤镜</span></div>
  </section>

  <section id="sec-features" class="site-section">
    <div class="sec-head"><span class="sec-kicker">为什么这么做</span><h2>生成归生成，修改归修改</h2><p>把「出图」和「精修」拆开，每一层都可控、可回溯、可复用。</p></div>
    <div class="feature-grid">
      <div class="feature-card"><span class="fc-ic">◇</span><h3>源文件中转</h3><p>WorkBuddy 生成 <code>.json</code> 源文件，用「打开源文件」、拖到画布或粘贴 JSON 三种方式载入。不依赖应用内模型，Key 只在服务器。</p></div>
      <div class="feature-card"><span class="fc-ic">✎</span><h3>像 PS 一样从零设计</h3><p>点「新建」得到一张空白画布，从左侧「插入」添加文字、形状、图片，图层、编组、对齐、属性、滤镜全部可用。</p></div>
      <div class="feature-card"><span class="fc-ic">◈</span><h3>每个元素都能改</h3><p>点画布或图层选中任意对象，右侧属性面板改文字、字号、颜色、位置、旋转、透明度；图片可裁剪圆形/圆角并调滤镜。</p></div>
    </div>
  </section>

  <section id="sec-flow" class="site-section alt">
    <div class="sec-head"><span class="sec-kicker">两种工作方式</span><h2>载入精修，或从头设计</h2><p>两条路都通向同一份可编辑的源文件和最终成品。</p></div>
    <div class="flow-grid">
      <div class="flow-card">
        <div class="flow-tag">方式 A · 载入源文件</div>
        <h3>Skill 生成源文件 → 精修 → 导出</h3>
        <ol><li>在 WorkBuddy 里接入 <code>wy-poster-source</code> Skill，生成 <code>.json</code> 源文件</li><li>点「打开源文件」，或直接拖到画布 / 粘贴整段 JSON</li><li>逐个元素改文字、换头像、调颜色，点「导出」出 PNG/JPG</li></ol>
        <button onclick="goEditor()">打开编辑器 →</button>
      </div>
      <div class="flow-card">
        <div class="flow-tag">方式 B · 从空白开始</div>
        <h3>新建空白画布 → 自己设计 → 导出</h3>
        <ol><li>点顶栏「＋ 新建」，给海报起个名字、选背景色</li><li>左侧「插入」添加文字、矩形/圆形/三角/线条/多边形、上传图片</li><li>用「图层」「编辑」面板排版，随时重命名、保存源文件</li></ol>
        <button onclick="goEditor()">新建空白海报 →</button>
      </div>
    </div>
  </section>

  <section id="sec-faq" class="site-section">
    <div class="sec-head"><span class="sec-kicker">常见问题</span><h2>先把边界说清楚</h2></div>
    <div class="faq-grid">
      <div class="faq-item"><h3>需要登录吗？</h3><p>编辑器本身不用登录，载入、精修、导出、保存源文件都能直接用。只有「保存到我的作品」「我的作品」需要登录（当前为邮箱 + 密码）。登录后可在「个人资料」里设置昵称和头像。</p></div>
      <div class="faq-item"><h3>「源文件」是什么？</h3><p>一个 JSON 文件，协议 v2：包含画布尺寸与 Fabric 对象数组。每个文字、形状、图片都是独立对象，载入后可单独选中修改。</p></div>
      <div class="faq-item"><h3>怎么生成匹配的源文件？</h3><p>在 WorkBuddy 里装 <code>wy-poster-source</code> Skill，说清主题和文案，它会生成校验通过的 <code>.json</code>。Skill 做得越好，你要改的越少。完整三步见「完整流程」和文档「源文件 Skill」。</p></div>
      <div class="faq-item"><h3>应用里能直接生成海报吗？</h3><p>当前版本不能。生成交给 WorkBuddy，应用负责载入与精修；应用内直接生成排在后续版本。</p></div>
      <div class="faq-item"><h3>作品存在哪里？</h3><p>登录后的作品存在服务器 PostgreSQL，按账号隔离。不登录时可以用「导出源文件 JSON」把成果存到本地。</p></div>
    </div>
  </section>

  <section class="site-cta">
    <h2>现在就开始做一张能改的海报</h2>
    <p>点「立即开始」直接进入编辑器，无需注册。</p>
    <div><button class="hero-primary" onclick="goEditor()">立即开始</button><button class="hero-ghost" onclick="goDocs()">先看文档</button></div>
  </section>

  <footer class="site-foot"><span>梧焰·海报精修</span><span>源文件协议 v2 · Vue 3 + Fabric.js + Express + PostgreSQL</span><span>当前版本不做应用内生成</span></footer>
</div>

<!-- ============ 产品文档视图 ============ -->
<div id="docsView" class="docs-view" style="display:none">
  <header class="docs-nav">
    <div class="sn-brand" onclick="goHome()" title="回到产品首页"><img class="sn-logo" :src="brandIcon" alt="海报精修"><span>梧焰·海报精修</span></div>
    <span class="docs-nav-title">产品文档</span>
    <div class="sn-actions"><button class="sn-ghost" onclick="goHome()">返回首页</button><button class="sn-primary" onclick="goEditor()">立即开始 →</button></div>
  </header>
  <div class="docs-layout">
    <aside class="docs-toc" id="docsToc"></aside>
    <article class="docs-body" id="docsBody" v-html="DOCS_HTML"></article>
  </div>
</div>

<!-- 对话外壳：DOM 保留供编辑器内核/自测使用，当前版本不做应用内生成，界面不可见 -->
<div id="shell" style="display:none">
  <aside class="side">
    <div class="brand"><span class="dot">梧</span> 海报 AI 应用</div>
    <button class="newchat" onclick="newConv()">＋ 新建对话</button>
    <div class="convlist" id="convlist"></div>
    <div class="foot">
      <button onclick="openSettings()">模型设置</button>
      <button onclick="showHelpFromShell()">使用说明</button>
    </div>
  </aside>
  <div class="main">
    <div class="topbar">
      <span class="title" id="convTitle">新对话</span>
      <span class="tag">源文件协议 v2</span>
      <span class="sp"></span>
      <span class="theme-wrap" style="position:relative">
        <button class="theme-btn" onclick="toggleThemeMenu(event)">主题</button>
        <div class="theme-menu"><button data-theme="light" onclick="setTheme('light')">明亮蓝白</button><button data-theme="dark" onclick="setTheme('dark')">深色护眼</button></div>
      </span>
      <select id="modelSel" title="当前模型"><option value="demo">演示模式</option><option value="custom">自定义模型</option></select>
      <button onclick="openSettings()">设置</button>
    </div>
    <div class="chatwrap" id="chatwrap">
      <div class="chatinner" id="chatinner">
        <div class="welcome" id="welcome"><h1>梧焰·海报精修</h1><p>当前版本：WorkBuddy 生成源文件 → 载入 → 精修 → 导出。</p></div>
        <div id="msgs"></div>
      </div>
    </div>
    <div class="composer"><div class="box"><textarea id="chatInput" placeholder="描述你要的海报…"></textarea><button onclick="sendChat()">发送</button></div></div>
  </div>
</div>

<!-- ============ 编辑器 ============ -->
<div id="editorView" class="on">
  <div class="ed-topbar backbar">
    <img class="ed-logo" :src="brandIcon" alt="海报精修" title="海报精修" onclick="goHome()">
    <button class="brand-home" onclick="goHome()" title="回到产品介绍首页；当前编辑内容会保留">返回首页</button>
    <span class="ed-sep"></span>
    <div class="ed-file">
      <button class="ed-name" id="editingName" onclick="renameCurrent()" title="点击给这张海报改名">正在编辑：未命名海报</button>
      <div class="ed-meta" id="edMeta">1080 × 608 · 源文件协议 v2</div>
    </div>
    <button class="save-state" onclick="saveCurrentWork()" title="把当前海报保存到「我的作品」（需登录）">
      <i class="savedot" id="dot"></i><span class="save-action">保存到我的作品</span><span class="save-hint" id="savetxt">已保存</span>
    </button>
    <span class="ed-sp"></span>
    <button class="ed-btn" onclick="newBlank()" title="清空画布，从一张空白海报开始自己设计">＋ 新建</button>
    <button class="ed-btn" onclick="document.getElementById('srcfile').click()" title="选择 WorkBuddy 生成的 .json 源文件">打开源文件</button>
    <div class="menu">
      <button class="ed-btn" onclick="toggleMenu(event,'mMore')" title="更多操作：保存、作品、导出源文件、使用说明、主题">更多 ▾</button>
      <div class="menu-pop" id="mMore" style="right:0;left:auto">
        <button onclick="saveCurrentWork()">保存到我的作品</button>
        <button onclick="showWorks()">我的作品</button>
        <button onclick="saveSource()">导出源文件 JSON</button>
        <button id="btnHelp" onclick="showHelp()">使用说明</button>
        <button onclick="goDocs()">产品文档</button>
        <div class="msep"></div>
        <button onclick="setTheme('light')">主题：明亮蓝白</button>
        <button onclick="setTheme('dark')">主题：深色护眼</button>
        <button onclick="goHome()">返回产品首页</button>
      </div>
    </div>
    <div class="menu">
      <button class="ed-btn primary" onclick="toggleMenu(event,'mExp')" title="把海报导出为 PNG 或 JPG 图片">导出 ▾</button>
      <div class="menu-pop" id="mExp" style="right:0;left:auto">
        <button onclick="exportPNG('png')">导出 PNG（高清）</button>
        <button onclick="exportPNG('jpg')">导出 JPG（体积小）</button>
      </div>
    </div>
    <span class="ed-sep"></span>
    <div id="accountBox" class="account-box"></div>
  </div>

  <div id="app">
    <nav class="rail">
      <div class="ri on" data-r="studio" onclick="railGo('studio')" title="图层：选中并调整元素上下顺序"><span class="icn">☰</span><span>图层</span></div>
      <div class="ri" data-r="ai" onclick="railGo('ai')" title="载入源文件 JSON"><span class="icn">⬆</span><span>载入</span></div>
      <div class="ri" data-r="insert" onclick="railGo('insert')" title="插入文字、形状、图片"><span class="icn">＋</span><span>插入</span></div>
      <div class="ri" data-r="edit" onclick="railGo('edit')" title="撤销重做、编组、对齐、层级"><span class="icn">✎</span><span>编辑</span></div>
      <div class="ri" data-r="assets" onclick="railGo('assets')" title="新建空白画布与本地素材"><span class="icn">▣</span><span>素材</span></div>
      <div class="ri" data-r="bg" onclick="railGo('bg')" title="设置画布底色"><span class="icn">◐</span><span>背景</span></div>
      <div class="ri" data-r="works" onclick="railGo('works')" title="查看已保存到账号的作品"><span class="icn">▤</span><span>作品</span></div>
      <div class="ri" data-r="set" onclick="railGo('set')" title="编辑器设置与快捷键"><span class="icn">⚙</span><span>设置</span></div>
    </nav>

    <aside class="leftpanel">
      <div class="lp-head"><span id="lpTitle">图层</span><span class="pill" id="layercount">0</span>
        <span class="pmove" onclick="moveLayer(1)" title="上移一层">↑</span>
        <span class="pmove" onclick="moveLayer(-1)" title="下移一层">↓</span>
      </div>
      <div class="lp-body" id="lpLayers"><div id="layerlist"></div></div>

      <div class="lp-body hidden" id="lpInsert">
        <div class="lp-card"><h4>文字</h4><button onclick="addText()">＋ 添加文字</button></div>
        <div class="lp-card"><h4>形状</h4>
          <div class="lp-grid">
            <button onclick="addRect()">矩形</button><button onclick="addCircle()">圆形</button>
            <button onclick="addTriangle()">三角</button><button onclick="addEllipse()">椭圆</button>
            <button onclick="addLine()">直线</button><button onclick="addPolygon()">多边形</button>
          </div>
        </div>
        <div class="lp-card"><h4>图片</h4>
          <button onclick="pickImg('new')">上传图片</button>
          <button onclick="pickImg('avatar')">圆形头像</button>
          <button onclick="pickImg('replace')">替换选中对象</button>
          <button onclick="pickImg('brand')">一键换品牌头像</button>
          <button onclick="pasteImg()">从剪贴板粘贴</button>
        </div>
      </div>

      <div class="lp-body hidden" id="lpEdit">
        <div class="lp-card"><h4>历史</h4><button onclick="undo()">↶ 撤销</button><button onclick="redo()">↷ 重做</button></div>
        <div class="lp-card"><h4>对象</h4>
          <button onclick="copySel()">复制</button><button onclick="pasteObj()">粘贴</button>
          <button onclick="dupSel()">原地复制</button><button onclick="grp()">编组</button>
          <button onclick="ungrp()">解组</button><button class="danger-txt" onclick="delSel()">删除</button>
        </div>
        <div class="lp-card"><h4>对齐</h4>
          <div class="lp-grid">
            <button onclick="align('left')">左对齐</button><button onclick="align('hcenter')">水平居中</button><button onclick="align('right')">右对齐</button>
            <button onclick="align('top')">顶对齐</button><button onclick="align('vcenter')">垂直居中</button><button onclick="align('bottom')">底对齐</button>
            <button onclick="distribute('h')">水平分布</button><button onclick="distribute('v')">垂直分布</button>
          </div>
        </div>
        <div class="lp-card"><h4>层级</h4><button onclick="front()">置于顶层</button><button onclick="back()">置于底层</button></div>
      </div>

      <div class="lp-body hidden" id="lpAssets">
        <div class="lp-card"><h4>新建</h4>
          <p>不载入源文件，从一张空白画布开始，像 PS 一样自己设计。</p>
          <button onclick="newBlank()">＋ 新建空白海报</button>
        </div>
        <div class="lp-card"><h4>载入源文件</h4>
          <p>WorkBuddy 生成源文件 JSON → 载入 → 精修 → 导出。</p>
          <button onclick="document.getElementById('maskAI').classList.add('show')">载入源文件</button>
        </div>
        <div class="lp-card"><h4>本地素材</h4><button onclick="pickImg('new')">上传图片</button><button onclick="pasteImg()">粘贴截图</button></div>
      </div>

      <div class="lp-body hidden" id="lpBg">
        <div class="lp-card"><h4>画布底色</h4><button onclick="showBg()">打开背景设置</button></div>
        <div class="lp-card"><h4>快捷预设</h4>
          <button onclick="document.getElementById('bgColor').value='#ffffff';canvas.backgroundColor='#ffffff';canvas.requestRenderAll()">白</button>
          <button onclick="document.getElementById('bgColor').value='#000000';canvas.backgroundColor='#000000';canvas.requestRenderAll()">黑</button>
          <button onclick="document.getElementById('bgColor').value='#f2f6fc';canvas.backgroundColor='#f2f6fc';canvas.requestRenderAll()">浅灰</button>
        </div>
      </div>
    </aside>

    <div class="canvas-area">
      <div class="canvas-bar">
        <button onclick="undo()" title="撤销上一步">↶</button><button onclick="redo()" title="重做">↷</button>
        <span class="cb-sep"></span>
        <button onclick="showPreview()" title="预览导出后的成品效果">预览效果</button>
        <span class="ed-sp"></span>
        <span class="cb-label">导出清晰度</span>
        <select id="mult" onchange="updateMultTip(this.value)" title="倍数越大，导出的图片尺寸越大" aria-label="导出清晰度">
          <option value="1">1× 标清</option><option value="2" selected>2× 高清（推荐）</option>
          <option value="3">3× 超清</option><option value="4">4× 印刷级</option>
        </select>
        <span class="cb-tip" id="multTip">2× = 2160 × 1216</span>
        <button class="primary" onclick="exportPNG('png')" title="导出 PNG 图片">PNG</button>
        <button class="primary" onclick="exportPNG('jpg')" title="导出 JPG 图片">JPG</button>
      </div>
      <stage id="stage"><canvas id="cv"></canvas></stage>
      <div class="zoom-ctrl">
        <span>缩放</span>
        <input type="range" id="zoom" min="30" max="200" value="72" oninput="setZoom(this.value)" aria-label="画布缩放">
        <span id="zoomtxt">72%</span>
      </div>
    </div>

    <aside class="props">
      <div class="panel-title">属性</div>
      <div id="props"></div>
    </aside>
  </div>

  <div class="statusbar">
    <span id="statusInfo">54 个对象 · 1080 × 608</span>
    <span class="ed-sp"></span>
    <span>拖拽图片 / .json 源文件到画布 · Ctrl+V 粘贴 · Shift 多选 · Ctrl+Z 撤销 · 点文件名可重命名</span>
  </div>
</div>

<input type="file" id="imgfile" accept="image/*" multiple hidden>
<input type="file" id="srcfile" accept=".json" hidden>
<input type="file" id="avatarFile" accept="image/png,image/jpeg,image/webp,image/gif" hidden>
<div id="toast"></div>

<!-- 兼容保留：旧下拉菜单 DOM（内核与自测可能引用这些 id） -->
<div style="display:none">
  <div class="menu-pop" id="mShape"><button onclick="addRect()">矩形</button><button onclick="addCircle()">圆形</button><button onclick="addTriangle()">三角形</button><button onclick="addEllipse()">椭圆</button><button onclick="addLine()">直线</button><button onclick="addPolygon()">多边形</button></div>
  <div class="menu-pop" id="mImg"><button onclick="pickImg('new')">上传</button><button onclick="pickImg('avatar')">头像</button><button onclick="pickImg('replace')">替换</button><button onclick="pickImg('brand')">品牌头像</button><button onclick="pasteImg()">粘贴</button></div>
  <div class="menu-pop" id="mEdit"><button onclick="copySel()">复制</button><button onclick="pasteObj()">粘贴</button><button onclick="dupSel()">复制</button><button onclick="grp()">编组</button><button onclick="ungrp()">解组</button><button onclick="undo()">撤销</button><button onclick="redo()">重做</button><button onclick="delSel()">删除</button></div>
  <div class="menu-pop" id="mArr"><button onclick="align('left')">左对齐</button><button onclick="align('hcenter')">居中</button><button onclick="align('right')">右对齐</button><button onclick="align('top')">顶对齐</button><button onclick="align('vcenter')">垂直居中</button><button onclick="align('bottom')">底对齐</button><button onclick="distribute('h')">水平分布</button><button onclick="distribute('v')">垂直分布</button><button onclick="front()">顶层</button><button onclick="back()">底层</button></div>
  <div class="tabbar"><div class="tab on" id="tabJava">Java组</div><div class="tab" id="tabAgent">智能体开发</div></div>
</div>

<div class="mask" id="maskPreview"><div class="dlg">
  <h3>效果展示</h3><button class="close" onclick="hideMask('maskPreview')">关闭</button>
  <div class="preview-wrap">
    <img id="previewImg" alt="效果展示">
    <div class="preview-side">
      <p><b>满意</b> → 直接导出成品。</p>
      <p><b>要改</b> → 关闭窗口，在画布或图层里选中元素修改；头像、Logo、插图都能导入替换。</p>
      <p>源文件是对象化的，任何元素都能增删改。</p>
      <div class="actions" style="justify-content:flex-start;flex-wrap:wrap">
        <button class="primary" onclick="exportPNG('png')">直接导出 PNG</button>
        <button onclick="hideMask('maskPreview')">返回编辑</button>
      </div>
    </div>
  </div>
</div></div>

<div class="mask" id="maskBg"><div class="dlg" style="width:420px">
  <h3>画布背景</h3><button class="close" onclick="hideMask('maskBg')">关闭</button>
  <p>背景是画布底色；海报自己的渐变背景是「背景」图层，可单独选中修改或隐藏。</p>
  <div class="row"><label>底色</label><input type="color" id="bgColor" value="#ffffff" oninput="canvas.backgroundColor=this.value;canvas.requestRenderAll()"></div>
  <div class="row"><label>预设</label>
    <button onclick="document.getElementById('bgColor').value='#ffffff';canvas.backgroundColor='#ffffff';canvas.requestRenderAll()">白</button>
    <button onclick="document.getElementById('bgColor').value='#000000';canvas.backgroundColor='#000000';canvas.requestRenderAll()">黑</button>
    <button onclick="document.getElementById('bgColor').value='#f2f6fc';canvas.backgroundColor='#f2f6fc';canvas.requestRenderAll()">浅灰</button>
  </div>
  <div class="actions"><button class="primary" onclick="snapshot();hideMask('maskBg')">确定</button></div>
</div></div>

<div class="mask" id="maskAI"><div class="dlg" style="width:680px">
  <h3>载入源文件</h3><button class="close" onclick="hideMask('maskAI')">关闭</button>
  <p>当前版本主流程：<b>WorkBuddy 生成源文件 JSON → 在这里载入 → 编辑器里逐个元素改 → 导出成品</b>。应用内直接生成留到后续版本。</p>
  <p>三种方式：① 选择 .json 文件；② 把 .json 文件<b>直接拖到画布</b>；③ 整段 JSON 粘贴到下面。</p>
  <div class="drop-hint" id="dropHint">把 <code>.json</code> 源文件拖到这里，或点下方「选择文件」</div>
  <textarea id="aiJson" class="json-area" placeholder="在此粘贴源文件 JSON…"></textarea>
  <div class="actions">
    <button onclick="document.getElementById('srcfile').click()">选择 .json 文件</button>
    <button onclick="document.getElementById('aiJson').value=JSON.stringify(buildSource(),null,2)">填入当前源文件作参考</button>
    <button class="primary" onclick="loadAIJson()">载入并编辑</button>
  </div>
</div></div>

<!-- 重命名 -->
<div class="mask" id="maskRename"><div class="dlg" style="width:420px">
  <h3>重命名海报</h3><button class="close" onclick="hideMask('maskRename')">关闭</button>
  <p>这个名字会用于「保存到我的作品」、导出 PNG/JPG 和源文件名。</p>
  <div class="form-row"><label>海报名称</label><input id="renameInput" type="text" maxlength="120" placeholder="例如：蓝桥杯 Java 组宣传海报"></div>
  <div class="actions"><button onclick="hideMask('maskRename')">取消</button><button class="primary" onclick="confirmRename()">确定</button></div>
</div></div>

<!-- 新建空白海报 -->
<div class="mask" id="maskNew"><div class="dlg" style="width:460px">
  <h3>新建空白海报</h3><button class="close" onclick="hideMask('maskNew')">关闭</button>
  <p>清空当前画布，从零开始设计。文字、形状、图片都在左侧「插入」面板里添加。</p>
  <div class="form-row"><label>海报名称</label><input id="newName" type="text" maxlength="120" value="未命名海报"></div>
  <div class="form-row"><label>背景颜色</label><input type="color" id="newBg" value="#ffffff" style="width:70px;height:32px;padding:2px;border:1px solid var(--line-strong);border-radius:6px;background:var(--input-bg)"></div>
  <div class="form-row"><label>画布尺寸</label><span class="form-static">1080 × 608（横版海报，当前版本固定）</span></div>
  <div class="form-warn">当前画布内容会被清空。若还没保存，请先点顶栏「保存到我的作品」，或用「更多 → 导出源文件 JSON」留档。</div>
  <div class="actions"><button onclick="hideMask('maskNew')">取消</button><button class="primary" onclick="confirmNewBlank()">创建空白海报</button></div>
</div></div>

<!-- 个人资料：昵称与头像 -->
<div class="mask" id="maskProfile"><div class="dlg" style="width:480px">
  <h3>个人资料</h3><button class="close" onclick="hideMask('maskProfile')">关闭</button>
  <p>昵称和头像会显示在右上角账户区，用来标识你自己的账号。</p>
  <div class="profile-av-row">
    <div class="profile-av" id="profileAv"></div>
    <div class="profile-av-acts">
      <button onclick="document.getElementById('avatarFile').click()">上传头像</button>
      <button onclick="clearAvatar()">移除头像</button>
      <span class="form-note">支持 PNG / JPG / WebP / GIF；自动裁成正方形并压缩到 160 × 160，原图最大 8MB。</span>
    </div>
  </div>
  <div class="form-row"><label>昵称</label><input id="profileName" type="text" maxlength="24" placeholder="例如：梧焰"></div>
  <div class="form-row"><label>登录邮箱</label><span class="form-static" id="profileEmail">—</span></div>
  <p class="form-note">昵称最多 24 个字，留空表示不设置；邮箱是登录账号，暂不支持自助修改。</p>
  <div class="profile-err" id="profileErr"></div>
  <div class="actions"><button onclick="hideMask('maskProfile')">取消</button><button class="primary" id="profileSave" onclick="saveProfile()">保存资料</button></div>
</div></div>

<div class="mask" id="maskHelp"><div class="dlg" style="width:660px">
  <h3>使用说明</h3><button class="close" onclick="hideMask('maskHelp')">关闭</button>
  <p><b>两种开始方式</b>：① 顶栏「打开源文件」载入 WorkBuddy 生成的 <code>.json</code>（也可拖到画布 / 粘贴整段 JSON）；② 顶栏「＋ 新建」得到空白画布，从左侧「插入」自己设计。</p>
  <p><b>命名与保存</b>：点顶栏文件名可重命名；点顶栏「保存到我的作品」存到云端（需登录，旁边小字显示是否已保存）；「更多 → 导出源文件 JSON」把成果下载到本地。</p>
  <p><b>左侧导航</b>：图层（选对象）、载入、插入（文字/形状/图片）、编辑（历史/编组/对齐/层级）、素材、背景、作品、设置。</p>
  <p><b>选中与变换</b>：单击选中，<kbd>Shift</kbd>+单击多选；拖拽移动、四角缩放；方向键微调 1px，<kbd>Shift</kbd>+方向键 10px。</p>
  <p><b>编辑</b>：<kbd>Ctrl</kbd>+<kbd>C</kbd>/<kbd>V</kbd> 复制粘贴，<kbd>Ctrl</kbd>+<kbd>D</kbd> 原地复制，<kbd>Ctrl</kbd>+<kbd>G</kbd> 编组，<kbd>Delete</kbd> 删除，<kbd>Ctrl</kbd>+<kbd>Z</kbd>/<kbd>Y</kbd> 撤销重做。</p>
  <p><b>导出</b>：画布上方选「导出清晰度」，2× 高清 = 2160 × 1216；再点 PNG / JPG，或顶栏「导出 ▾」。</p>
  <p><b>账号</b>：编辑器不用登录也能用；右上角可登录 / 注册，登录后点账户菜单里的「个人资料 · 设置昵称与头像」设置昵称和头像。账户菜单还能打开「我的作品」或退出登录。登录弹窗可随时关闭或按 Esc 返回。</p>
</div></div>

<div class="mask" id="maskSettings"><div class="dlg set-dlg" style="width:720px">
  <h3>设置</h3><button class="close" onclick="hideMask('maskSettings')">关闭</button>

  <div class="set-group">
    <h4>导出与文件命名</h4>
    <p class="set-note">导出的文件会存到<b>浏览器的「下载」文件夹</b>。文件名按下面的规则自动生成，方便在一堆文件里一眼找到。</p>
    <div class="set-row"><label>默认导出清晰度</label>
      <select id="setScale"><option value="1">1× 标清</option><option value="2">2× 高清（推荐）</option><option value="3">3× 超清</option><option value="4">4× 印刷级</option></select>
      <span class="set-help">下次打开应用时画布上方默认选这个倍数</span>
    </div>
    <div class="set-row"><label>文件名前缀</label><input id="setPrefix" type="text" maxlength="20" placeholder="留空不加前缀">
      <span class="set-help">例如填「梧焰」，文件名就以它开头</span>
    </div>
    <div class="set-row"><label>文件名包含</label>
      <div class="set-checks">
        <label><input type="checkbox" id="setIncProject"> 项目名</label>
        <label><input type="checkbox" id="setIncSize"> 画布尺寸</label>
        <label><input type="checkbox" id="setIncScale"> 导出倍数</label>
        <label><input type="checkbox" id="setIncTime"> 日期时间</label>
      </div>
    </div>
    <div class="set-row"><label>分隔符</label>
      <select id="setSep"><option value="_">下划线 _</option><option value="-">短横线 -</option></select>
    </div>
    <div class="set-preview"><span>文件名预览</span><code id="setNamePreview">—</code></div>
  </div>

  <div class="set-group">
    <h4>新建空白海报</h4>
    <div class="set-row"><label>默认名称</label><input id="setNewName" type="text" maxlength="60" placeholder="未命名海报"></div>
    <div class="set-row"><label>默认背景色</label><input id="setNewBg" type="color" style="width:72px;height:32px;padding:2px;border:1px solid var(--line-strong);border-radius:6px;background:var(--input-bg)"></div>
    <p class="set-note">画布尺寸当前固定 1080 × 608 横版。载入源文件时以源文件里的尺寸为准。</p>
  </div>

  <div class="set-group">
    <h4>界面</h4>
    <div class="set-row"><label>主题</label><select id="setTheme"><option value="light">明亮蓝白</option><option value="dark">深色护眼</option></select></div>
    <div class="set-row"><label>属性面板字号</label>
      <select id="setPropFont"><option value="12">小</option><option value="13">中（默认）</option><option value="14">大</option><option value="15">特大</option></select>
    </div>
    <div class="set-row"><label>状态栏对象数</label><label class="set-switch"><input type="checkbox" id="setShowCount"> 显示「N 个对象」</label></div>
  </div>

  <div class="set-group">
    <h4>文件都存在哪里</h4>
    <p class="set-note"><b>导出的图片和源文件</b>：保存到浏览器的「下载」文件夹。这是浏览器的安全规定，网页不能自己指定别的文件夹。</p>
    <p class="set-note"><b>怎么改下载位置</b>：Chrome / Edge → 右上角「⋯」→ 设置 → 下载内容 → 位置 → 改成你要的文件夹。</p>
    <p class="set-note"><b>「我的作品」</b>：登录后保存在服务器，按账号隔离，换设备登录也能看到。本地偏好（本窗口的设置）只存在当前浏览器。</p>
    <div class="set-btns">
      <button onclick="exportSettingsFile()">导出我的设置</button>
      <button onclick="document.getElementById('setImportFile').click()">导入设置</button>
      <button onclick="resetAllSettings()">恢复默认</button>
      <button class="danger" onclick="clearLocalCache()">清除本地缓存</button>
      <input type="file" id="setImportFile" accept=".json,application/json" style="display:none">
    </div>
    <p class="set-note">清除本地缓存只删当前浏览器里的临时对话与偏好，不会删你账号里的作品。快捷键说明在「使用说明」里。</p>
  </div>

  <div style="display:none"><input id="cfgBase"><input id="cfgKey"><input id="cfgModel"><input id="cfgSys"></div>
  <div class="acts"><button class="pri" onclick="saveAllSettings()">保存设置</button><button onclick="hideMask('maskSettings')">取消</button></div>
</div></div>
</div>
</template>

<script setup>
import { onMounted } from 'vue'
import DEFAULT_SOURCE from './assets/default-source.json'
import { boot } from './editor/legacy.js'
import { initTheme, applyTheme } from './theme.js'
import { initBackend } from './backend-bridge.js'
import { initEditorUI } from './editor-ui.js'
import { DOCS_HTML, DOCS_TOC } from './docs-content.js'

// Logo 资源路径：跟随 Vite base（生产 /wy-poster/，开发 /），避免线上 404
const brandIcon = (import.meta.env.BASE_URL || '/') + 'brand/精修之眼-图标-透明.png'

onMounted(() => {
  window.__poster = boot(DEFAULT_SOURCE)
  initTheme()
  window.toggleThemeMenu = e => {
    e.stopPropagation()
    e.currentTarget.parentElement?.querySelector('.theme-menu')?.classList.toggle('show')
  }
  window.setTheme = id => {
    applyTheme(id)
    document.querySelectorAll('.theme-menu').forEach(m => m.classList.remove('show'))
  }
  // 文档目录（不用 hash 锚点，避免和视图路由冲突）
  const toc = document.getElementById('docsToc')
  if (toc) {
    toc.innerHTML = DOCS_TOC.map((t, i) =>
      `<button data-doc="${t.id}" class="${i === 0 ? 'on' : ''}" onclick="document.getElementById('${t.id}').scrollIntoView({behavior:'smooth',block:'start'})">${t.title}</button>`
    ).join('')
    const body = document.getElementById('docsBody')
    body?.addEventListener('scroll', () => {
      let active = DOCS_TOC[0]?.id
      for (const t of DOCS_TOC) {
        const el = document.getElementById(t.id)
        if (el && el.getBoundingClientRect().top <= 140) active = t.id
      }
      toc.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.doc === active))
    }, { passive: true })
  }
  initEditorUI(window.__poster)
  initBackend(window.__poster)
})
</script>
