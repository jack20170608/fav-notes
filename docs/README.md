# FavNotes 学习文档

欢迎阅读 FavNotes 项目学习文档！

## 文档列表

| 编号 | 文档 | 说明 |
|------|------|------|
| 10 | [项目概述](./10-项目概述.md) | 项目定位、功能、技术选型 |
| 11 | [技术栈详解](./11-技术栈详解.md) | 所有依赖库及版本 |
| 12 | [目录结构](./12-目录结构.md) | 项目文件组织方式 |
| 13 | [核心概念](./13-核心概念.md) | App Router、RSC、Prisma、shadcn/ui 等 |
| 14 | [数据模型](./14-数据模型.md) | 数据库表结构和关系 |
| 15 | [页面与路由](./15-页面与路由.md) | 各页面结构和 API 路由 |
| 16 | [组件详解](./16-组件详解.md) | 核心组件实现分析 |
| 17 | [常用命令](./17-常用命令.md) | 开发常用命令 |
| 18 | [常见问题](./18-常见问题.md) | FAQ 和问题解决 |
| 19 | [学习路径推荐](./19-学习路径推荐.md) | 不同背景学习者的路径推荐 |

## 快速导航

### 新手入门

推荐按顺序阅读：

```
10 → 17 → 11 → 12 → 13 → 14 → 15 → 16
```

### 快速运行

1. 安装依赖: `npm install`
2. 启动开发: `npm run dev`
3. 访问: http://localhost:5800

### 理解代码

建议从笔记模块入手（最简单的核心功能）：
1. 页面: `src/app/notes/page.tsx`
2. API: `src/app/api/notes/route.ts`
3. 组件: `src/components/notes/MarkdownEditor.tsx`

## 附加资源

- [Next.js 文档](https://nextjs.org/docs)
- [React 文档](https://react.dev)
- [Prisma 文档](https://www.prisma.io/docs)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [shadcn/ui](https://ui.shadcn.com)

## 项目结构

```
fav-notes/
├── src/
│   ├── app/           # 页面和 API (App Router)
│   ├── components/    # React 组件
│   ├── lib/           # 工具函数
│   └── types/         # TypeScript 类型
├── docs/              # 学习文档
├── prisma/            # 数据库 Schema
├── public/            # 静态资源
└── package.json       # 依赖配置
```