# 原型对齐方案 (Prototype Alignment Plan)

> 目标:将 `prototype/` 下三个 HTML 原型(`notes.html` / `bookmark.html` / `dagtasks.html`)的设计与功能,对齐到当前 Next.js 16 + Prisma + shadcn 代码库。
> 用途:差距清单 + 分阶段落地计划,**确认后再逐步实现**。

---

## 0. 现状速览

| 维度 | 原型 (prototype/) | 当前代码库 |
|---|---|---|
| 框架 | 静态 HTML + Tailwind CDN | Next.js **16.2.9** + React 19 + App Router |
| 设计语言 | **Material Design 3**(品牌蓝 `secondary #0058be`、`primary #091426`、`surface-*` 多层级、`outline/outline-variant`) | shadcn `base-nova` + Tailwind v4,**oklch 纯中性灰**(无品牌色) |
| 图标 | Material Symbols | **lucide** |
| 字体 | Inter + JetBrains Mono | Geist Sans + Geist Mono |
| 默认主题 | light | dark |
| 数据 | — | Prisma 5 + SQLite:`Note` / `Category`(树) / `Bookmark` |
| 已有页面 | — | `/`(→重定向 `/notes`)、`/notes`、`/bookmarks` |
| DAG Tasks | 完整原型 | **完全缺失**(schema/API/页面/组件皆无) |

> 注:`PLAN.md` 写的是 Next.js 14,已与实际 16.2.9 不符;本方案以实际代码为准。

---

## 1. 差距清单(逐维度)

### 1.1 设计系统(根因差距)

原型在每个 HTML 内联了同一套 `tailwind.config`,包含:

- **配色**:`primary #091426` / `secondary #0058be` / `tertiary` / `surface` + `surface-{bright,dim,container,container-low/low/high/highest}` 多层级 / `outline` + `outline-variant` / `error` 等(完整 M3 色板)
- **spacing token**:`gutter(12)` / `component-gap(8)` / `unit(4)` / `tree-indent(20)` / `container-padding(16)`
- **fontSize token**:`label-md` / `body-sm` / `headline-sm` / `display-sm` / `code-block` / `body-md`(含 lineHeight / fontWeight)
- **fontFamily**:Inter(body/headline) / JetBrains Mono(label/code)
- **图标**:Material Symbols Outlined(带 `font-variation-settings`)

当前 `globals.css` 仅有 shadcn 中性灰变量,**无 surface 层级、无 spacing/fontSize token、无品牌色**。这是"看起来不像原型"的根因。

### 1.2 导航骨架(SideNavBar / TopNavBar)

| 区域 | 原型 | 当前 `Sidebar.tsx` / `Header.tsx` |
|---|---|---|
| 左侧栏宽度 | 固定 260px,品牌区 + CTA + 导航 + Footer + 用户区 + 可折叠 | 56/224 窄栏,仅「笔记/书签」两项 + 新建按钮 |
| 导航项 | Bookmarks / Markdown Notes / **DAG Tasks**(带激活态) | 缺 DAG Tasks |
| Footer | Settings / Support + 用户头像 + 套餐 | 无 |
| 顶栏 | 面包屑(Dashboard/Recent)+ 搜索 + Export/Share + 通知 + more + 头像 | 仅一个 ⌘K 搜索按钮 + 主题切换 |

### 1.3 Notes 模块

| 原型三栏 | 当前实现 | 缺口 |
|---|---|---|
| 左:Notebooks 文件树(Projects / Meeting Notes / Archive)+ 存储用量 | 无文件夹树,笔记是扁平卡片网格 | **Note 无层级字段**,无 Notebook 概念 |
| 中:行内 Markdown 编辑器(工具栏 Bold/Italic/Link/Code/Image/Checklist + Review Mode + Save + 行内 Review Point) | `NoteDialog` 弹窗(Tabs 编辑/预览) | 无行内编辑器、无工具栏快捷、无 Review Point |
| 右:Review 评论面板(可隐藏,@提及) | 无 | **无 Comment 模型** |

### 1.4 Bookmarks 模块

| 原型 | 当前实现 | 缺口 |
|---|---|---|
| 分类树(All/Favorites/Recently Added + Collections 树)+ 面包屑 | `CategoryTree` 已有树形 + 全部/未分类 | 缺 Favorites/Recently Added 虚拟节点、缺面包屑 |
| 卡片:封面大图区 + 标题 + 描述 + 链接 + 标签 + 收藏星 + 编辑/删除浮层 | 卡片只有 favicon 小图标 + archive | **无封面图字段**、无收藏星(`isStarred`)、视觉差距大 |
| 筛选栏:Tags / Sort 下拉 + Import + 计数 + 网格/列表切换 | 无 | 缺筛选栏、缺导入、缺视图切换 |

### 1.5 DAG Tasks 模块(完全缺失)

原型能力:

- 画布 + SVG 连接线(带流动动画)
- 任务节点四态:`DONE` / `WIP` / `TODO` / `BLOCKED`,含依赖(`Blocked by`)、进度条、负责人头像、拖拽手柄
- 节点可拖拽;点击打开右侧详情面板(标题/状态/依赖/描述/Edit/View Log)
- 工具栏:架构切换、Canvas/List 视图、Auto-layout、节点计数
- 浮动控件:缩放、Fit、新建任务 FAB

当前:无任何相关代码与数据模型。

---

## 2. 关键决策点(需你拍板)

| # | 决策 | 选项 | 推荐 | 确认结果 |
|---|---|---|---|---|
| A | **设计语言** | ① 全量切 M3 ② 保留 neutral ③ 混合 | ③ 混合 | ✅ **混合** |
| B | **笔记组织** | Notebook 模型 / 不做层级 | 引入 Notebook | ✅ **引入 Notebook 模型** |
| C | **DAG Tasks 范围** | 全功能 / 最小可用版 | 最小可用版 | ✅ **最小可用版** |
| D | **Review 功能** | Phase 2 做 / 延后 | 延后 | ✅ **先延后** |

> 决策确认日期:2026-06-28。后续各 Phase 据此推进。

---

## 3. 分阶段落地计划

### Phase 0 — 设计 token 地基 ✅(依赖决策 A)— 已完成 2026-06-28

- `globals.css`:在现有 shadcn 变量基础上**增补** M3 token(`--color-secondary` 蓝、`surface-*` 层级、`outline`/`outline-variant`、`tertiary`),并做 shadcn 变量映射(`--primary` ← 深蓝、`--accent`/`--muted` ← surface 层)
- `layout.tsx`:换字体为 Inter(`--font-sans`)+ JetBrains Mono(`--font-mono`)
- `@theme inline` 增补 spacing(`gutter`/`container-padding`/`tree-indent`)与 fontSize token
- **不改动任何业务组件**,仅样式变量层
- 验收:页面主色调变品牌蓝、字体变 Inter,现有 notes/bookmarks 功能不破坏

### Phase 1 — 导航骨架对齐 ✅ — 已完成 2026-06-28

- 重构 `Sidebar.tsx` → 原型 SideNavBar(260px、品牌区、`New Entry` CTA、三导航含 DAG 激活态、Footer Settings/Support + 用户区、可折叠)
- 重构 `Header.tsx` → 原型 TopNavBar(面包屑 Dashboard/Recent、搜索、Export/Share、通知、more、头像)
- 新增 `/tasks` 路由占位页(空画布)
- 验收:三模块导航可切换,骨架接近原型

### Phase 2 — Notes 三栏重构 ✅ — 已完成 2026-06-28(依赖决策 B/D)

- 新增 `Notebook` 模型 + `Note.notebookId`;migration
- 左栏:`NotebookTree` 组件(文件夹/笔记树 + 存储用量)
- 中栏:行内 `MarkdownEditor`(textarea + 工具栏快捷插入 + Save),替代 Dialog 为主编辑入口
- 右栏:预留 Review 面板结构(决策 D 决定是否实现评论)
- 验收:选中笔记在编辑器打开,左栏切换笔记本

### Phase 3 — Bookmarks 视觉对齐

- `Bookmark` 增 `coverImage`(fetch 时抓取 `og:image`)+ `isStarred`;migration
- 卡片:封面大图区 + 收藏星 + 编辑/删除浮层
- 筛选栏:Tags / Sort 下拉、Import、网格/列表切换、计数
- 分类树补 Favorites / Recently Added 虚拟节点;面包屑
- 验收:卡片视觉接近原型

### Phase 4 — DAG Tasks 新增 ✅ — 已完成 2026-06-28(依赖决策 C)

- schema:`Task`(id/title/description/status/position{x,y}/progress/assignee/timestamps)+ `TaskDependency`(taskId/dependsOnId)
- API:`/api/tasks` CRUD + 依赖管理
- 页面 `/tasks`:画布容器 + SVG 连线层 + 节点组件 + 拖拽 + 右侧详情面板 + 工具栏(架构/Canvas-List/Auto-layout/计数)+ 缩放控件 + FAB
- **最小版**:节点创建/拖拽/状态切换/详情;连线编辑与 Auto-layout 后续迭代
- 验收:可建任务节点、拖拽、看依赖、开详情面板

---

## 4. 数据模型演进总览

| 模型 | 新增字段/模型 | 引入阶段 |
|---|---|---|
| `Notebook`(新) | id / name / parentId? / createdAt / updatedAt | Phase 2 |
| `Note` | + `notebookId String?` | Phase 2 |
| `Bookmark` | + `coverImage String?` / + `isStarred Boolean @default(false)` | Phase 3 |
| `Task`(新) | id / title / description / status / x / y / progress / assignee / timestamps | Phase 4 |
| `TaskDependency`(新) | taskId / dependsOnId | Phase 4 |
| `Comment`(新,可选) | id / noteId / author / content / createdAt | Phase 2(若做 Review) |

> 每个 Phase 自带 `prisma migrate dev`;当前 `dev.db` 已在 `.gitignore`,迁移文件入仓。

---

## 5. 风险与注意事项

1. **设计语言不一致是最大返工源**:Phase 0 未定调前勿动业务组件(否则配色要二次改)。
2. **字体变量现状**:`globals.css` 的 `--font-sans: var(--font-sans)` 存在自引用,`layout.tsx` 仅设 `--font-geist-sans`;Phase 0 需一并修正变量映射。
3. **DAG 画布交互复杂**:拖拽坐标持久化、连线随节点移动重算、缩放变换矩阵——建议最小版先不做连线编辑,降低风险。
4. **tags 字段类型**:实际为 `String`(JSON),`PLAN.md` 误写 `String[]`;对齐期不建议贸然改类型(牵动 API 与组件),保持现状。
5. **PLAN.md 过时**:写的 Next.js 14 / tailwind.config.ts 等与现状(16 / Tailwind v4)不符;对齐完成后可统一更新或以本方案为准。
