---
name: wy-poster-source
version: 1.1.1
display_name: 海报精修 · 源文件生成
display_name_en: Poster Retouch - Source File Generator
description: "生成「梧焰·海报精修」可直接载入的源文件协议 v2 JSON（.json）。当用户要做课程宣传海报、活动海报、知识卡片等平面物料，并希望生成结果能直接传入海报精修工具逐元素编辑时使用。覆盖两种工作方式：AI 出初稿源文件供人精修，或从规范骨架搭出版式。触发词：海报源文件、生成海报 JSON、poster-studio、1080x608 海报、课程宣传海报、可编辑海报、传给海报精修工具。"
description_zh: "生成「梧焰·海报精修」可直接载入的源文件协议 v2 JSON。当用户要做课程宣传海报、活动海报、知识卡片等平面物料，并希望生成结果能直接传入海报精修工具逐元素编辑时使用。覆盖两种工作方式：AI 出初稿源文件供人精修，或从规范骨架搭出版式。触发词：海报源文件、生成海报 JSON、poster-studio、1080x608 海报、可编辑海报。"
description_en: "Generate protocol v2 JSON source files that load directly into Poster Retouch (Wuyan). Use when creating course promo posters, event posters, or knowledge cards that need element-by-element editing in the poster editor. It covers two modes - AI drafts the source file for human refinement, or build from a standard layout skeleton. Trigger words - poster source file, generate poster JSON, poster-studio, 1080x608 poster, editable poster."
agent_created: true
---

# 海报精修 · 源文件生成

## 目标

生成一份「载入即能用」的海报源文件 JSON。衡量标准只有一个：**人接到这份源文件后，需要改的地方越少越好**——这正是这套流程里 Skill 的价值，生成端做得越扎实，后面的精修就越轻。

**初稿必须是完整的**：文案是初稿，配图也是生成端自己生成的，连图带文一起交付。AI 这一环的价值就是解决「想不出来」——版式想不出来，配图也想不出来。**绝不允许用占位色块顶替配图、让人去编辑器里上传**；那等于把 AI 最该干的那一半活推给了人，产品核心就没了。

**做法沿用本项目一贯方式**：AI 生成插画素材，文字/色块用代码精确绘制，两者合成为一份源文件——即「AI 出插画、代码绘文字」。**不要把带文字的整张海报交给 AI 一次画完**（那样文字糊在图里，人没法逐字定稿）。详见下方「生图方式」。

本 Skill 只负责生成**初稿源文件**，不做精修、不导出。它是流水线的第一环。

## 何时使用

- 用户要一张海报、宣传图、课程封面、知识卡片，且希望后续能逐个文字/形状/图片地改。
- 用户明确说"生成源文件""传给海报精修工具""用协议 v2 输出 JSON"。
- 用户要在 WorkBuddy 里跑完整链路：接入本 Skill → 生成源文件 → 传入编辑器精修导出。

## 完整链路（要向用户讲清楚）

这是一整套流程，三段缺一不可：

1. **接入 Skill** — 本 Skill 决定生成质量。它越懂协议和版式，初稿越接近成品，人要改的越少。
2. **生成匹配的源文件** — 严格按协议 v2 输出 `.json`，保存到工作区，文件名用 `海报名-源文件.json`。
3. **传入海报精修工具编辑** — 打开 `http://101.132.35.111/wy-poster/#editor`，用"打开源文件"选择该 JSON（或拖进画布、粘贴整段 JSON），逐元素精修后导出 PNG/JPG。

生成完成后，主动告诉用户第 3 步怎么做，不要只丢一个 JSON 路径就结束。

## 生成流程

### 第 1 步：明确海报信息

向用户确认（缺失时用合理默认，并说明假设）：
- **主题**：课程名 / 活动名 / 卡片主题
- **受众与用途**：给谁看、用在哪
- **核心文案**：主标题、副标题、要点（2–4 条）、署名
- **配图需求**：需要什么图（人物插画 / 图标 / 场景图 / 无需配图），放在哪个位置
- **风格倾向**：科技蓝 / 稳重深蓝 / 活力暖色 / 极简白底

用户给出的课程名、文案、署名**逐字保留**，不要改写、不要扩写、不要替换。注意：用户给的是**文案事实**，不是最终措辞——整份文案仍是初稿，最终由作者定稿。

### 生图方式：AI 出插画素材 + 脚本合成（本项目一贯做法）

这是用户已经做出来过的成熟方式，**照它来，不要另起一套**。核心分工：**AI 只负责插画素材，文字和色块用代码精确绘制**，最后把两者合成一份源文件。

为什么必须分开：让 AI 直接生成一张「带文字的整图」塞进 image 对象，字就糊在图里，人没法逐字定稿——这正是产品要解决的问题。所以 AI 只出插画，文字必须是独立 textbox。

1. **AI 生成插画素材**：按主题和风格，用生图能力（WorkBuddy 里用 ImageGen）生成**不含文字的插画**——主视觉小人、装饰元素等。生成后抠成透明底、去掉水印，保存到工作区。这一步解决「配图想不出来」。
2. **插画转 data URL 内嵌**：读图转成 `data:image/png;base64,<图片 base64>`（JPEG 用 `data:image/jpeg;base64,...`），在 `fabric.objects` 里放 `image` 对象：
   ```json
   { "type": "image", "name": "小人插画", "left": 60, "top": 120, "width": 420, "height": 320, "src": "data:image/png;base64,...", "scaleX": 1, "scaleY": 1 }
   ```
   `name` 用中文说明图是什么，`src` 就是上面那串 data URL。先缩到合适尺寸再转 base64 控制体积，但**不要因为体积改成占位**——内嵌是配图随源文件载入的唯一方式。
3. **文字/色块用代码精确绘制**：主标题、副标、要点、署名、卡片、色块、线条，逐个写成独立 Fabric 对象（文字用 textbox + `splitByGrapheme:true`）。用户文案逐字写进 `text` 字段。这一步保证文字 100% 可控、可逐字定稿。

**样板参照**：项目里 `示例源文件-Java组海报.json`（约 1.85 MB、54 个对象）就是用户做好的成品源文件——2 张内嵌 PNG（「小人插画」「火箭装饰」，透明底）做视觉，其余 52 个对象是文字/色块/线条，全部独立可编辑。它是旧版协议 v1，字段细节以本 Skill 的协议 v2 为准，但「AI 出插画素材 + 文字代码绘制 + 内嵌合成」这套分工是项目既有事实，照搬这个思路。

编辑器里的「上传图片」不是用来补占位的，而是给人**替换已生成的插画**用的——人看着不对，换成自己的素材。这个区别要跟用户讲清楚。

### 第 2 步：按规范搭版式

读取 `references/protocol.md` 拿到完整协议与字段约束，读取 `references/layout-patterns.md` 选择版式骨架。核心纪律：

- 画布固定 **1080 × 608**（横版）；所有对象必须落在画布内。
- 每个对象都要有 `name`（图层名），中文命名，便于编辑器图层面板识别。
- 文字优先用 `textbox` 且带 `splitByGrapheme: true`，否则中文换行会丢。
- 字体统一 `Microsoft YaHei`；字号形成层级（主标题 ≥ 48，副标题 24–36，正文 16–20，署名 ≥ 14）。
- 一个对象只做一件事：标题、色块、卡片分开，不要塞进 `group` 嵌套（编辑器对深层编组支持有限）。
- 背景用 `rect` 铺满画布（left=0, top=0, width=1080, height=608），不要只靠 `fabric.background`。
- **配图用 `image` 对象、以 data URL 内嵌**（格式见第 1 步）。源文件因此可能有 1–2 MB，这是正常的，不要用占位色块代替。校验脚本不会再拦 base64。

### 第 3 步：校验后交付

生成 JSON 后**必须**运行校验脚本，不通过就修到通过：

```bash
python scripts/validate_source.py <源文件.json>
```

脚本检查：顶层结构、协议版本、画布尺寸、对象必填字段、越界、字号层级、图层名、中文 textbox 换行标记、image 对象是否带合法 src。base64 内嵌**允许且正确**，不再拦。

通过后：
1. 保存为工作区文件，命名 `海报名-源文件.json`。
2. 告诉用户对象数、画布尺寸、配图数量，以及如何传入编辑器。
3. 说明分工：文案是初稿、配图已生成，最终措辞、要不要换图由作者定稿——呼应"AI 出初稿，人做定稿"。

## 失败模式（务必避开）

| 症状 | 原因 | 修正 |
|---|---|---|
| 载入后对象数不对 / 空白 | 顶层不是 `app/version/name/canvas/fabric`，或 `fabric.objects` 不是数组 | 严格按 `references/protocol.md` 结构 |
| 中文文字不换行 / 编辑后丢字 | 用了 `text` 或漏 `splitByGrapheme` | 改 `textbox` + `splitByGrapheme: true` |
| 图层面板全是 "Object" | 没写 `name` | 每个对象加中文 `name` |
| 载入后配图是空色块 | 用 rect 占位代替 image 对象 | AI 生成插画、抠透明底、以 data URL 内嵌为 image 对象 |
| 文字改不了 / 糊在图里 | 让 AI 生成了带文字的整图塞进 image | AI 只出无字插画，文字用代码写成独立 textbox（逐字可控） |
| image 不显示 | src 不是 data URL 或不是可访问 http URL | 用 `data:image/png;base64,...`，检查前缀 |
| 源文件 1–2 MB | 内嵌配图，正常现象 | 不必改成占位；图可先缩到合适尺寸再转 base64 |
| 元素被裁切 | left/top/width/height 越出 1080×608 | 跑校验脚本检查越界；注意 image 的 scaleX/scaleY |
| 人接手后要大改 | 对象合并成 group、样式无层级、文案被改写 | 拆成独立对象、建立字号层级、逐字保留用户文案事实 |

## 资源

- `references/protocol.md` — 协议 v2 完整字段说明与最小可用示例
- `references/layout-patterns.md` — 课程海报 / 活动海报 / 知识卡片三套版式骨架与坐标
- `scripts/validate_source.py` — 生成后必跑的校验脚本
- `assets/starter-source.json` — 最小可用骨架，可作为生成起点复制修改
