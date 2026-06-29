import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type"); // "note" or "bookmark"

    const where = type ? { type } : {};

    let categories = await prisma.category.findMany({
      where,
      orderBy: { name: "asc" },
      include: {
        _count: {
          select: { bookmarks: true, notes: true },
        },
      },
    });

    // 转换 _count 字段以兼容前端
    categories = categories.map((c) => ({
      ...c,
      bookmarkCount: c._count.bookmarks,
      noteCount: c._count.notes,
    }));

    return NextResponse.json(categories, {
      headers: {
        "Content-Type": "application/json; charset=utf-8",
      },
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch categories" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, parentId, type = "note" } = body;

    const category = await prisma.category.create({
      data: {
        name,
        parentId: parentId || null,
        type,
      },
    });

    return NextResponse.json(category);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to create category" },
      { status: 500 }
    );
  }
}