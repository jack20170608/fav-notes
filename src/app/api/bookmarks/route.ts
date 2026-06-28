import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const categoryId = searchParams.get("categoryId");

    const where = categoryId ? { categoryId } : {};

    const bookmarks = await prisma.bookmark.findMany({
      where,
      orderBy: [
        { isArchived: "asc" },
        { createdAt: "desc" },
      ],
    });
    return NextResponse.json(bookmarks);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch bookmarks" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { url, title, description, favicon, tags, categoryId } = body;

    const bookmark = await prisma.bookmark.create({
      data: {
        url,
        title,
        description,
        favicon,
        tags: JSON.stringify(tags || []),
        categoryId: categoryId || null,
      },
    });

    return NextResponse.json(bookmark);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to create bookmark" },
      { status: 500 }
    );
  }
}