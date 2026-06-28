import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { CategoryTreeNode } from "@/types";

export async function GET() {
  try {
    const categories = await prisma.category.findMany({
      orderBy: [{ name: "asc" }],
      include: {
        _count: {
          select: { bookmarks: true },
        },
      },
    });

    // Build tree structure
    const buildTree = (parentId: string | null): CategoryTreeNode[] => {
      return categories
        .filter((cat) => cat.parentId === parentId)
        .map((cat) => ({
          id: cat.id,
          name: cat.name,
          parentId: cat.parentId,
          createdAt: cat.createdAt.toISOString(),
          updatedAt: cat.updatedAt.toISOString(),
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