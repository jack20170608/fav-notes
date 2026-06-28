import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
  try {
    const notebooks = await prisma.notebook.findMany({
      orderBy: [{ name: "asc" }],
      include: {
        _count: {
          select: { notes: true },
        },
      },
    });
    return NextResponse.json(notebooks);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch notebooks" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, parentId } = body;

    const notebook = await prisma.notebook.create({
      data: {
        name,
        parentId: parentId || null,
      },
    });

    return NextResponse.json(notebook);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to create notebook" },
      { status: 500 }
    );
  }
}
