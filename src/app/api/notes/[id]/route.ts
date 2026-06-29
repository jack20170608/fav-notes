import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const note = await prisma.note.findUnique({
      where: { id },
      include: {
        categories: {
          include: {
            category: true,
          },
        },
      },
    });

    if (!note) {
      return NextResponse.json({ error: "Note not found" }, { status: 404 });
    }

    const transformed = {
      ...note,
      categoryIds: note.categories.map((c) => c.categoryId),
      categories: note.categories.map((c) => c.category),
      tags: JSON.parse(note.tags || "[]"),
    };

    return NextResponse.json(transformed);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch note" },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { title, content, tags, isPinned, isStarred, categoryIds } = body;

    // 如果有 categoryIds，更新分类关联
    if (categoryIds !== undefined) {
      // 先删除现有关联
      await prisma.noteCategory.deleteMany({
        where: { noteId: id },
      });

      // 再创建新的关联
      if (categoryIds && categoryIds.length > 0) {
        await prisma.noteCategory.createMany({
          data: categoryIds.map((categoryId: string) => ({
            noteId: id,
            categoryId,
          })),
        });
      }
    }

    const note = await prisma.note.update({
      where: { id },
      data: {
        ...(title !== undefined && { title }),
        ...(content !== undefined && { content }),
        ...(tags !== undefined && { tags: JSON.stringify(tags) }),
        ...(isPinned !== undefined && { isPinned }),
        ...(isStarred !== undefined && { isStarred }),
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
    return NextResponse.json(
      { error: "Failed to update note" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await prisma.note.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to delete note" },
      { status: 500 }
    );
  }
}