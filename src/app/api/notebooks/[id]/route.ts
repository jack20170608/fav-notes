import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const notebook = await prisma.notebook.findUnique({
      where: { id },
      include: {
        children: true,
        _count: {
          select: { notes: true, children: true },
        },
      },
    });

    if (!notebook) {
      return NextResponse.json(
        { error: "Notebook not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(notebook);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch notebook" },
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
    const { name, parentId } = body;

    const notebook = await prisma.notebook.update({
      where: { id },
      data: {
        name,
        parentId: parentId || null,
      },
    });

    return NextResponse.json(notebook);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to update notebook" },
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

    // 子笔记本提升到顶级(parentId = null),由 schema onDelete SetNull 也会兜底
    await prisma.notebook.updateMany({
      where: { parentId: id },
      data: { parentId: null },
    });

    // 笔记移出笔记本(notebookId = null),变未归类
    await prisma.note.updateMany({
      where: { notebookId: id },
      data: { notebookId: null },
    });

    await prisma.notebook.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to delete notebook" },
      { status: 500 }
    );
  }
}
