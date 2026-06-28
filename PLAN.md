# fav-notes 项目实施计划

## 项目概述

**项目名称**: fav-notes  
**类型**: 个人工作助理 Web 应用  
**技术栈**: Next.js 14 + shadcn/ui + SQLite + App Router  
**核心功能**: 笔记管理 + 网页书签收藏

---

## 一、系统架构

```
┌─────────────────────────────────────────────────────────┐
│                    Next.js 14 App                        │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────┐  │
│  │   笔记模块   │  │   书签模块   │  │   搜索模块      │  │
│  │  (Notes)    │  │ (Bookmarks) │  │   (Search)     │  │
│  └──────┬──────┘  └──────┬──────┘  └───────┬────────┘  │
│         │                │                  │           │
│  ┌──────┴────────────────┴──────────────────┴────────┐  │
│  │              Prisma ORM (SQLite)                  │  │
│  └──────────────────────┬────────────────────────────┘  │
│                         │                               │
│  ┌──────────────────────┴────────────────────────────┐  │
│  │              SQLite Database                       │  │
│  │    (notes.db / bookmarks.db)                       │  │
│  └────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────┘
```

---

## 二、数据库 Schema

### 2.1 笔记 (Notes)

```prisma
model Note {
  id        String   @id @default(cuid())
  title     String
  content   String   // 支持 Markdown
  tags      String[] // 标签
  isPinned  Boolean  @default(false)
  isStarred Boolean  @default(false)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

### 2.2 书签 (Bookmarks)

```prisma
model Bookmark {
  id          String   @id @default(cuid())
  url         String   @unique
  title       String
  description String?
  favicon     String?
  tags        String[]
  isArchived  Boolean  @default(false)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}
```

---

## 三、核心功能模块

### 3.1 笔记模块 (Notes)
- [x] 创建笔记 (支持 Markdown 编辑)
- [x] 编辑笔记
- [x] 删除笔记
- [x] 置顶/取消置顶
- [x] 收藏/取消收藏
- [x] 标签管理
- [x] 搜索笔记

### 3.2 书签模块 (Bookmarks)
- [x] 添加书签 (URL 解析自动获取标题/favicon)
- [x] 编辑书签
- [x] 删除书签
- [x] 归档/取消归档
- [x] 标签管理
- [x] 搜索书签
- [x] 一键打开书签

### 3.3 搜索模块
- [x] 全局搜索 (笔记 + 书签)
- [x] 标签过滤

---

## 四、UI/UX 设计

### 4.1 布局结构

```
┌──────────────────────────────────────────────────────────┐
│  ┌──────┐  ┌─────────────────────────────────────────┐  │
│  │ Logo │  │ 🔍 搜索...                    [+ 新建] │  │
│  └──────┘  └─────────────────────────────────────────┘  │
│  ┌──────┐  ┌────────────────────────────────────────┐   │
│  │      │  │                                        │   │
│  │ 侧边栏 │  │              主内容区                  │   │
│  │      │  │                                        │   │
│  │ 笔记  │  │   - 笔记列表 / 卡片展示                │   │
│  │ 书签  │  │   - 书签网格 / 列表展示                │   │
│  │ 标签  │  │   - 详情面板 / 编辑器                  │   │
│  │      │  │                                        │   │
│  └──────┘  └────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────┐   │
│  │ 状态栏: 笔记数量 | 书签数量 | 最后同步时间         │   │
│  └──────────────────────────────────────────────────┘   │
└──────────────────────────────────────────────────────────┘
```

### 4.2 使用 shadcn/ui 组件

| 组件 | 用途 |
|------|------|
| `Card` | 笔记/书签卡片展示 |
| `Button` | 操作按钮 |
| `Input` / `SearchInput` | 搜索框 |
| `Dialog` | 创建/编辑弹窗 |
| `DropdownMenu` | 右键菜单 |
| `Tabs` | 笔记/书签切换 |
| `Badge` | 标签展示 |
| `Toast` | 操作反馈 |
| `Skeleton` | 加载状态 |

### 4.3 设计风格
- **主题**: 深色/浅色双模式 (默认深色)
- **主色调**: 蓝紫色系 (`#6366f1` / indigo-500)
- **字体**: Inter + JetBrains Mono (代码)
- **动效**: 轻微过渡动画

---

## 五、API 设计

### 5.1 笔记 API

| 方法 | 路径 | 说明 |
|------|------|------|
| `GET` | `/api/notes` | 获取所有笔记 |
| `GET` | `/api/notes/[id]` | 获取单条笔记 |
| `POST` | `/api/notes` | 创建笔记 |
| `PUT` | `/api/notes/[id]` | 更新笔记 |
| `DELETE` | `/api/notes/[id]` | 删除笔记 |
| `GET` | `/api/notes/search?q=` | 搜索笔记 |

### 5.2 书签 API

| 方法 | 路径 | 说明 |
|------|------|------|
| `GET` | `/api/bookmarks` | 获取所有书签 |
| `GET` | `/api/bookmarks/[id]` | 获取单条书签 |
| `POST` | `/api/bookmarks` | 创建书签 |
| `PUT` | `/api/bookmarks/[id]` | 更新书签 |
| `DELETE` | `/api/bookmarks/[id]` | 删除书签 |
| `GET` | `/api/bookmarks/search?q=` | 搜索书签 |
| `POST` | `/api/bookmarks/fetch` | 抓取 URL 元数据 |

---

## 六、实现步骤

### Phase 1: 项目初始化 (预计 15 分钟)
- [ ] 1.1 创建 Next.js 14 项目 (`npx create-next-app@latest`)
- [ ] 1.2 安装并配置 shadcn/ui
- [ ] 1.3 安装 Prisma + SQLite
- [ ] 1.4 配置 Tailwind CSS 主题

### Phase 2: 数据库层 (预计 20 分钟)
- [ ] 2.1 初始化 Prisma schema
- [ ] 2.2 创建数据库迁移
- [ ] 2.3 编写 Prisma Client 工具函数

### Phase 3: 后端 API (预计 40 分钟)
- [ ] 3.1 实现笔记 CRUD API
- [ ] 3.2 实现书签 CRUD API
- [ ] 3.3 实现 URL 元数据抓取
- [ ] 3.4 实现搜索 API

### Phase 4: 前端页面 (预计 60 分钟)
- [ ] 4.1 创建布局组件 (侧边栏 + 头部)
- [ ] 4.2 实现笔记列表页
- [ ] 4.3 实现书签列表页
- [ ] 4.4 实现创建/编辑弹窗
- [ ] 4.5 实现搜索功能

### Phase 5: 功能完善 (预计 30 分钟)
- [ ] 5.1 添加标签管理
- [ ] 5.2 添加收藏/置顶功能
- [ ] 5.3 添加深色/浅色主题切换
- [ ] 5.4 添加 Toast 反馈
- [ ] 5.5 加载状态优化

### Phase 6: 测试与部署 (预计 15 分钟)
- [ ] 6.1 功能测试
- [ ] 6.2 构建优化
- [ ] 6.3 部署到 Vercel / 本地运行

---

## 七、文件结构

```
fav-notes/
├── prisma/
│   └── schema.prisma          # 数据库 schema
├── src/
│   ├── app/
│   │   ├── api/               # API 路由
│   │   │   ├── notes/
│   │   │   └── bookmarks/
│   │   ├── page.tsx           # 首页 (重定向到 /notes)
│   │   ├── layout.tsx         # 根布局
│   │   └── globals.css        # 全局样式
│   ├── components/
│   │   ├── ui/                # shadcn/ui 组件
│   │   ├── layout/            # 布局组件
│   │   ├── notes/             # 笔记相关组件
│   │   └── bookmarks/         # 书签相关组件
│   ├── lib/
│   │   ├── db.ts              # Prisma 客户端
│   │   └── utils.ts           # 工具函数
│   └── types/
│       └── index.ts           # 类型定义
├── public/
│   └── ...                    # 静态资源
├── .env                       # 环境变量
├── next.config.js
├── tailwind.config.ts
├── tsconfig.json
└── package.json
```

---

## 八、技术选型理由

| 技术 | 理由 |
|------|------|
| **Next.js 14** | App Router + Server Actions，数据获取更简单 |
| **shadcn/ui** | 可定制化高，代码可控，符合现代审美 |
| **Prisma + SQLite** | 零配置，本地开发友好，后期可无缝迁移 PostgreSQL |
| **TypeScript** | 类型安全，减少运行时错误 |
| **Tailwind CSS** | 快速构建响应式 UI |

---

## 九、风险与注意事项

1. **URL 元数据抓取**: 部分网站可能有反爬措施，需要做好错误处理
2. **Markdown 安全**: 使用 `react-markdown` + `remark-gfm`，防止 XSS
3. **数据备份**: SQLite 文件需定期备份
4. **移动端适配**: 后续可根据需要添加响应式优化

---

## 十一、书签分类功能 (Phase 7)

### 11.1 功能概述
类似 Chrome 书签管理器，支持树形分类结构。

### 11.2 布局设计 (三段式)
```
┌────────┬────────────┬────────────────────────────┐
│ 侧边栏  │  分类树     │       书签列表              │
│        │            │                            │
│ 笔记   │ 📁 工作    │  ┌─────┐ ┌─────┐ ┌─────┐   │
│ 书签   │  📁 技术   │  │     │ │     │ │     │   │
│        │    子分类  │  │书签1 │ │书签2 │ │书签3 │   │
│        │  📁 生活   │  │     │ │     │ │     │   │
│        │  📁 未分类 │  └─────┘ └─────┘ └─────┘   │
└────────┴────────────┴────────────────────────────┘
```

### 11.3 数据库变更
```prisma
model Category {
  id        String     @id @default(cuid())
  name      String
  parentId  String?
  parent    Category?  @relation("CategoryTree", fields: [parentId], references: [id])
  children  Category[] @relation("CategoryTree")
  bookmarks Bookmark[]
  createdAt DateTime   @default(now())
  updatedAt DateTime   @updatedAt
}

model Bookmark {
  // ... existing fields
  categoryId String?
  category   Category? @relation(fields: [categoryId], references: [id])
}
```

### 11.4 实现步骤
- [ ] 11.4.1 更新 Prisma schema 并执行迁移
- [ ] 11.4.2 添加 Category 类型定义
- [ ] 11.4.3 创建分类 API (CRUD + 树形结构)
- [ ] 11.4.4 创建 CategoryTree 组件
- [ ] 11.4.5 创建 CategoryDialog 组件
- [ ] 11.4.6 更新书签页面为三段式布局
- [ ] 11.4.7 更新 BookmarkDialog 支持选择分类

---

## 十二、预期成果

- ✅ 一个完整的本地个人笔记 & 书签管理工具
- ✅ 支持 Markdown 编辑
- ✅ 支持标签分类
- ✅ 支持树形分类 (类似 Chrome 书签)
- ✅ 支持全局搜索
- ✅ 深色/浅色主题
- ✅ 响应式设计
