import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const notebookId = searchParams.get("notebookId");

    // notebookId === "null" 表示未归类;省略表示全部
    const where =
      notebookId === "null"
        ? { notebookId: null }
        : notebookId
          ? { notebookId }
          : {};

    const notes = await prisma.note.findMany({
      where,
      orderBy: [
        { isPinned: "desc" },
        { updatedAt: "desc" },
      ],
    });
    return NextResponse.json(notes);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch notes" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { title, content, tags, notebookId } = body;

    const note = await prisma.note.create({
      data: {
        title,
        content,
        tags: JSON.stringify(tags || []),
        notebookId: notebookId || null,
      },
    });

    return NextResponse.json(note);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to create note" },
      { status: 500 }
    );
  }
}