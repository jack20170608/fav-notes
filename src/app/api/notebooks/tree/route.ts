import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import type { NotebookTreeNode } from "@/types";

export async function GET() {
  try {
    const notebooks = await prisma.notebook.findMany({
      orderBy: [{ name: "asc" }],
      include: {
        notes: {
          orderBy: [{ isPinned: "desc" }, { updatedAt: "desc" }],
        },
      },
    });

    // Build tree structure with notes under each notebook
    const buildTree = (parentId: string | null): NotebookTreeNode[] => {
      return notebooks
        .filter((nb) => nb.parentId === parentId)
        .map((nb) => ({
          id: nb.id,
          name: nb.name,
          parentId: nb.parentId,
          createdAt: nb.createdAt.toISOString(),
          updatedAt: nb.updatedAt.toISOString(),
          children: buildTree(nb.id),
          notes: nb.notes.map((note) => ({
            ...note,
            tags: note.tags,
            createdAt: note.createdAt.toISOString(),
            updatedAt: note.updatedAt.toISOString(),
          })),
        }));
    };

    const tree = buildTree(null);

    return NextResponse.json(tree);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch notebook tree" },
      { status: 500 }
    );
  }
}
