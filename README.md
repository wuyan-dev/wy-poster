# 海报精修 · wy-poster

> AI 出初稿，人做定稿。

一张海报卡住的地方，往往只有两处：想不出来，和改不到位。

**策略是：用 AI 帮忙解决初版需要的想象力问题（人的难点），然后人来控制具体的实现以及修饰完善工作（人的痛点，AI 生成不如意）**

所以把链路拆开，各接一半：Agent 负责初版的想象力，人负责修饰与完善。AI 给出的是可能，人给出的是判断——起点在 AI，落点在人。这个项目做的，就是把两者接起来：接收 Agent 生成的源文件，把每个文字、形状、图片都变成可编辑对象，让你接着判断和收尾。

[在线演示](http://101.132.35.111/wy-poster/)

## 完整工作流程

这个工具是整条链路里的第三环。前三环接起来，才是它的完整用法：

**① 接入 Skill → ② 生成匹配的源文件 → ③ 传入海报精修工具编辑**

1. **接入 Skill**：在工作里装上 [`wy-poster-source`](./skills/wy-poster-source/)（也已发布在 WorkBuddy 开放平台，可直接在技能页搜「海报精修 · 源文件生成」）。
2. **生成源文件**：告诉 Agent 主题和文案，它按[协议 v2](#源文件协议-v2) 产出一份 JSON——AI 出插画素材、文字与色块用代码精确绘制，连图带文一起内嵌进源文件。
3. **传入编辑器精修**：把 JSON 拖进编辑器或粘贴载入，逐个元素改文字、换图、调色，导出 PNG / JPG。

Skill 的质量直接决定后面要改多少。没有它，Agent 生成的 JSON 格式各异、字段缺失、中文换行丢失，人接到手要大改；有了它，初稿从一开始就是能载入、能编辑的正确结构，人只做判断与收尾——这正是「AI 出初稿，人做定稿」落到工程上的样子。

## 源文件协议 v2

源文件是一份 JSON，编辑器靠它还原出逐元素可编辑的海报：

```json
{
  "app": "poster-studio",
  "version": 2,
  "name": "课程宣传海报",
  "canvas": { "width": 1080, "height": 608 },
  "fabric": {
    "version": "5.3.0",
    "background": "#ffffff",
    "objects": [ /* Fabric.js 对象数组 */ ]
  }
}
```

要点：

- 画布固定 `1080 × 608`。
- 每个对象都有中文 `name`，在图层面板里可读。
- 文字用 `textbox`，中文必须设 `splitByGrapheme: true`，否则换行会丢。
- 配图是 `image` 对象，`src` 用 `data:image/png;base64,...` 内嵌，随源文件一起载入；编辑器里的「上传图片」是给人**替换**图用的，不是补占位。
- 生成端只出**无字插画素材**（透明底），文字一律用代码绘制成独立对象——否则字糊在图里就没法逐字定稿了。

完整字段说明见 [`skills/wy-poster-source/references/protocol.md`](./skills/wy-poster-source/references/protocol.md)，校验脚本见 [`skills/wy-poster-source/scripts/validate_source.py`](./skills/wy-poster-source/scripts/validate_source.py)。

## 本地运行

需要 Node.js 22+；用到账号和作品存储时还需要 PostgreSQL。

```bash
npm install
cp .env.example .env        # 按注释填好数据库和（可选）模型配置
npm run dev:all             # 前端 5188 + 后端 5189 一起起
```

也可以分开跑：`npm run dev`（前端）、`npm run dev:server`（后端）。前端打开 `http://127.0.0.1:5188/`。

**当前版本不做应用内生成**——生成交给 WorkBuddy 的 Skill，应用只负责载入与精修。`.env` 里的 `MODEL_*` 是给后端代理预留的，可先留空。

## 技术栈

| 层 | 选型 |
|---|---|
| 前端 | Vue 3.5 + Vite 6 |
| 编辑器 | Fabric.js 5.1（`public/vendor/fabric.min.js`，内核在 `src/editor/legacy.js`） |
| 后端 | Node.js 22 + Express 4 |
| 数据库 | PostgreSQL，三表 `users / works / conversations` |
| 鉴权 | JWT（7 天）+ bcryptjs（12 轮），按用户 8 次/分钟限流 |

## 目录结构

```
wy-poster/
├── src/                      # 前端：首页 / 文档 / 编辑器三个视图
│   ├── App.vue               # 页面模板
│   ├── style.css             # 样式（飞书式低饱和蓝灰）
│   ├── docs-content.js       # 文档页正文
│   ├── api.js                # 前端 API 客户端
│   ├── editor/legacy.js      # Fabric 编辑器内核
│   └── editor-ui.js          # 编辑器界面增强层
├── server/                   # Express 后端
│   ├── index.js              # 入口，生产同进程托管 dist、SPA fallback 排除 /api/
│   ├── config.js             # 环境变量
│   ├── db/schema.sql         # 三表结构（启动幂等迁移）
│   ├── middleware/           # JWT 鉴权、按用户限流
│   └── routes/               # auth / generate / works / convs
├── skills/wy-poster-source/  # 生成源文件的 Skill（协议、版式、校验、骨架）
├── public/vendor/            # Fabric.js（MIT）
├── brand/                    # 品牌资产（精修之眼图标、字标）
├── .env.example              # 配置模板（.env 不进版本库）
└── index.html                # 通过 <script> 引入 Fabric
```

## 后端接口

| 方法 | 路径 | 说明 |
|---|---|---|
| GET | `/api/health` | 健康检查 |
| POST | `/api/auth/register` / `/api/auth/login` | 注册 / 登录，返回 JWT |
| GET | `/api/auth/me` | 当前账号信息 |
| PATCH | `/api/auth/profile` | 昵称与头像 |
| GET | `/api/generate/status` | 模型配置状态（不含 Key） |
| POST | `/api/generate` | 服务端代理调用模型（预留） |
| GET/POST | `/api/works` | 作品列表 / 保存 |
| GET/POST | `/api/conversations` | 会话同步 |

除 health / register / login 外均需 `Authorization: Bearer <token>`。模型 Key 只存服务端 `.env`，`/api/generate/status` 只返回是否配置与模型名，不返回 Key。

## 边界与后续版本

- 当前版本不做应用内直接生成；生成交给 WorkBuddy Skill，应用只负责载入与精修。
- 新建空白画布固定 1080 × 608；自定义尺寸排在后续版本。
- Pinia / Vue Router 已安装但未启用；多实例部署时内存限流需换 Redis。
- 手机号 + 验证码登录需要短信服务商，当前未启用。

## 许可

源代码按 [MIT](./LICENSE) 开源，© 梧焰。

**品牌资产例外**：上条的 MIT 许可**不适用于本项目的品牌资产**——包括 Logo「精修之眼」、字标、图标、favicon、品牌名称，以及 `brand/` 与 `public/brand/` 目录下的视觉材料。这些资产版权归梧焰所有，未经书面许可，不得使用、复制、修改或用于商业用途、他人产品标识。详见 [LICENSE](./LICENSE) 中的品牌资产例外条款。

第三方组件：Fabric.js 5.1（MIT）、Vue 3（MIT）、Vite（MIT）、Express（MIT）。
