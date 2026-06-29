import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const categoryId = searchParams.get("categoryId");

    // 构建查询条件
    const where: any = {};

    if (categoryId === "null" || categoryId === "uncategorized") {
      // 获取未分类的笔记 (没有任何分类关联的笔记)
      where.categories = { none: {} };
    } else if (categoryId) {
      // 获取指定分类下的笔记
      where.categories = { some: { categoryId } };
    }

    const notes = await prisma.note.findMany({
      where,
      orderBy: [
        { isPinned: "desc" },
        { updatedAt: "desc" },
      ],
      include: {
        categories: {
          include: {
            category: true,
          },
        },
      },
    });

    // 转换数据格式
    const transformed = notes.map((note) => ({
      ...note,
      categoryIds: note.categories.map((c) => c.categoryId),
      categories: note.categories.map((c) => c.category),
      tags: JSON.parse(note.tags || "[]"),
    }));

    return NextResponse.json(transformed);
  } catch (error) {
    console.error("Error fetching notes:", error);
    return NextResponse.json(
      { error: "Failed to fetch notes" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { title, content, tags, categoryIds } = body;

    const note = await prisma.note.create({
      data: {
        title,
        content,
        tags: JSON.stringify(tags || []),
        ...(categoryIds && categoryIds.length > 0
          ? {
              categories: {
                create: categoryIds.map((categoryId: string) => ({
                  categoryId,
                })),
              },
            }
          : {}),
      },
      include: {
        categories: {
          include: {
            category: true,
          },
        },
      },
    });

    const transformed = {
      ...note,
      categoryIds: note.categories.map((c) => c.categoryId),
      categories: note.categories.map((c) => c.category),
      tags: JSON.parse(note.tags || "[]"),
    };

    return NextResponse.json(transformed);
  } catch (error) {
    console.error("Error creating note:", error);
    return NextResponse.json(
      { error: "Failed to create note" },
      { status: 500 }
    );
  }
}