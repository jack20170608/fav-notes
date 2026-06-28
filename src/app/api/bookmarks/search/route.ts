import { NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get("q") || "";
    const categoryId = searchParams.get("categoryId");

    const where: Prisma.BookmarkWhereInput = {
      OR: [
        { title: { contains: query } },
        { url: { contains: query } },
        { description: { contains: query } },
      ],
    };

    if (categoryId) {
      where.categoryId = categoryId;
    }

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
      { error: "Failed to search bookmarks" },
      { status: 500 }
    );
  }
}