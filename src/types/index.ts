export interface Note {
  id: string;
  title: string;
  content: string;
  tags: string;
  isPinned: boolean;
  isStarred: boolean;
  createdAt: string;
  updatedAt: string;
  // 以下字段可能由 API 返回
  categoryIds?: string[];
  categories?: Category[];
}

export interface NoteWithCategories extends Note {
  categories: Category[];
}

export interface Category {
  id: string;
  name: string;
  type: "note" | "bookmark";
  parentId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CategoryTreeNode extends Category {
  children: CategoryTreeNode[];
}

// 笔记-分类关联
export interface NoteCategory {
  id: string;
  noteId: string;
  categoryId: string;
}

export interface Bookmark {
  id: string;
  url: string;
  title: string;
  description: string | null;
  favicon: string | null;
  tags: string;
  isArchived: boolean;
  categoryId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface FetchMetadata {
  url: string;
  title: string;
  description: string;
  favicon: string;
}

export type TaskStatus = "TODO" | "WIP" | "DONE" | "BLOCKED";

export interface TaskDependency {
  id: string;
  taskId: string;
  dependsOnId: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  x: number;
  y: number;
  progress: number;
  createdAt: string;
  updatedAt: string;
}

export interface TaskWithDeps extends Task {
  dependencies: TaskDependency[];
  dependents: TaskDependency[];
}

/** 用于创建/更新的部分字段 */
export type TaskInput = Partial<
  Pick<Task, "title" | "description" | "status" | "x" | "y" | "progress">
>;