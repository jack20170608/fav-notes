import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { CategoryTreeNode, Category } from "@/types";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type") || "note";

    const categories = await prisma.category.findMany({
      where: { type },
      orderBy: [{ name: "asc" }],
      include: {
        _count: {
          select: { bookmarks: true, notes: true },
        },
      },
    });

    // Build tree structure
    const buildTree = (parentId: string | null): CategoryTreeNode[] => {
      return categories
        .filter((cat) => cat.parentId === parentId)
        .map((cat) => ({
          ...cat,
          type: cat.type as "note" | "bookmark",
          parentId: cat.parentId,
          createdAt: cat.createdAt.toISOString(),
          updatedAt: cat.updatedAt.toISOString(),
          bookmarkCount: cat._count.bookmarks,
          noteCount: cat._count.notes,
          children: buildTree(cat.id),
        }));
    };

    const tree = buildTree(null);

    return NextResponse.json(tree);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch category tree" },
      { status: 500 }
    );
  }
}