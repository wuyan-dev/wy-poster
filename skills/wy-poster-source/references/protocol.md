# 源文件协议 v2

海报精修工具载入的源文件是一个 JSON 对象。目标是"载入即能用"——以下每个字段都影响编辑器能否正确还原对象。

## 顶层结构

```json
{
  "app": "poster-studio",
  "version": 2,
  "name": "Java 组 · 从零到国奖",
  "canvas": { "width": 1080, "height": 608 },
  "fabric": {
    "version": "5.1.0",
    "background": "#FFFFFF",
    "objects": []
  }
}
```

| 字段 | 要求 | 说明 |
|---|---|---|
| `app` | 固定 `poster-studio` | 应用标识，错误则不认 |
| `version` | 固定 `2` | 协议版本 |
| `name` | 字符串 | 用于作品名、导出文件名、源文件名。用人类可读的中文名 |
| `canvas.width` / `canvas.height` | 数字 | 当前固定 1080 × 608，编辑器按此设画布 |
| `fabric.version` | `"5.3.0"` 或 `"5.1.0"` | Fabric 版本标记 |
| `fabric.background` | 十六进制色 | 画布底色；仍建议用 rect 铺一层作为可编辑背景 |
| `fabric.objects` | 数组 | 每个元素是一个独立可编辑对象。这是核心 |

## 对象通用字段

所有对象都应有：

| 字段 | 类型 | 说明 |
|---|---|---|
| `type` | 字符串 | `rect` / `circle` / `text` / `textbox` / `line` / `triangle` / `ellipse` / `polygon` / `image` |
| `name` | 字符串 | **必填**。中文图层名，如"主标题""副标卡""署名"。图层面板靠它识别 |
| `left` / `top` | 数字 | 左上角坐标（像素） |
| `fill` | 字符串或渐变对象 | 填充色 |
| `opacity` | 数字 0–1 | 可选 |
| `angle` | 数字 | 可选，旋转角度 |
| `selectable` | 布尔 | 可选，默认 true；背景可设 false 防止误选 |

### 文字对象（`type: text` / `textbox`）

| 字段 | 说明 |
|---|---|
| `text` | 文字内容，用户给的文案逐字保留 |
| `fontSize` | 字号。主标题 ≥ 48，副标题 24–36，正文 16–20，署名 ≥ 14 |
| `fontFamily` | 固定 `Microsoft YaHei` |
| `fontWeight` | `normal` / `bold` |
| `fill` | 文字颜色，保证与背景有足够对比 |
| `textAlign` | `left` / `center` / `right` |
| `width` | **textbox 必填**，文本框宽度（决定换行） |
| `splitByGrapheme` | **中文必填 true**，否则编辑器保存后中文换行会丢 |
| `lineHeight` | 可选，行高倍数，如 1.3 |

优先用 `textbox`：可自动换行、编辑时可直接改内容，最适合中文。
`text` 只用于单行短标签（编号、"01"、署名小字）。

### 图片对象（`type: image`）

配图走本项目一贯做法：**AI 只生成不含文字的插画素材**（主视觉小人、装饰元素），抠透明底后**以 data URL 内嵌**为 image 对象；文字另用 textbox 精确绘制，两者合成一份源文件。不要把带文字的整图塞进 image——那样文字不可逐字编辑。占位色块也不算配图。

| 字段 | 说明 |
|---|---|
| `src` | **必填**。`data:image/png;base64,<base64>` 或 `data:image/jpeg;base64,<base64>`；也可用可访问的 http(s) URL |
| `name` | 中文图层名，说明图是什么，如"小人插画""火箭装饰" |
| `left` / `top` / `width` / `height` | 位置与尺寸 |
| `scaleX` / `scaleY` | 缩放，通常 1 |
| `clipPath` | 可选，圆形/圆角裁剪 |

生成步骤：用生图能力产出图片 → 缩到合适尺寸 → 读文件转 base64 → 拼成 data URL 写入 `src`。

编辑器载入走 Fabric `loadFromJSON`，只认 data URL 或可访问 URL；本地文件路径（如 `C:\...` 或 `./img.png`）无效。源文件含 1–2 MB 内嵌图属正常。

编辑器里的「上传图片」是给人**替换**已生成配图用的，不是用来补占位。

### 形状对象

- `rect`：`width` / `height` / `rx` / `ry`（圆角）
- `circle`：`radius`
- `ellipse`：`rx` / `ry`
- `triangle`：`width` / `height`
- `line`：`x1` / `y1` / `x2` / `y2` / `stroke` / `strokeWidth`
- `polygon`：`points` 数组 `[{x,y}, ...]`

### 渐变填充

```json
"fill": {
  "type": "linear",
  "gradientUnits": "pixels",
  "coords": { "x1": 0, "y1": 0, "x2": 0, "y2": 608 },
  "colorStops": [
    { "offset": 0, "color": "#5CB4FF" },
    { "offset": 1, "color": "#1E5FC7" }
  ]
}
```

## 编辑器保留的字段

编辑器给 Fabric 的 `toObject` 打了补丁，保存时额外保留：
`name` / `selectable` / `splitByGrapheme` / `lockMovementX` / `lockMovementY` / `lockScalingX` / `lockScalingY`。

生成时写这些字段是安全的，会在保存后继续保留。

## 载入方式（告诉用户）

1. 编辑器顶栏"打开源文件" → 选 `.json`
2. 把 `.json` 文件拖到画布
3. 把整段 JSON 粘进"载入"弹窗

三种都会同步顶栏文件名与对象数。载入后无需登录即可精修、导出、保存源文件。

## 最小可用示例

一个能载入并渲染出标题的极简源文件：

```json
{
  "app": "poster-studio",
  "version": 2,
  "name": "示例海报",
  "canvas": { "width": 1080, "height": 608 },
  "fabric": {
    "version": "5.3.0",
    "background": "#FFFFFF",
    "objects": [
      { "type": "rect", "name": "背景", "left": 0, "top": 0, "width": 1080, "height": 608, "fill": "#F5F7FA", "selectable": false },
      { "type": "textbox", "name": "主标题", "left": 80, "top": 240, "width": 920, "text": "把海报做成可编辑的源文件", "fontSize": 60, "fontFamily": "Microsoft YaHei", "fontWeight": "bold", "fill": "#1F2329", "splitByGrapheme": true, "textAlign": "center" }
    ]
  }
}
```
