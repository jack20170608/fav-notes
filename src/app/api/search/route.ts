import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get("q") || "";

    if (!query) {
      return NextResponse.json({ notes: [], bookmarks: [] });
    }

    const [notes, bookmarks] = await Promise.all([
      prisma.note.findMany({
        where: {
          OR: [
            { title: { contains: query } },
            { content: { contains: query } },
          ],
        },
        orderBy: [
          { isPinned: "desc" },
          { updatedAt: "desc" },
        ],
        take: 10,
      }),
      prisma.bookmark.findMany({
        where: {
          OR: [
            { title: { contains: query } },
            { url: { contains: query } },
            { description: { contains: query } },
          ],
        },
        orderBy: [
          { isArchived: "asc" },
          { createdAt: "desc" },
        ],
        take: 10,
      }),
    ]);

    return NextResponse.json({ notes, bookmarks });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to search" },
      { status: 500 }
    );
  }
}