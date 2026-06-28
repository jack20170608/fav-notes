import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

/** 新建依赖:taskId 依赖 dependsOnId */
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { taskId, dependsOnId } = body;

    if (!taskId || !dependsOnId) {
      return NextResponse.json(
        { error: "taskId and dependsOnId are required" },
        { status: 400 }
      );
    }
    if (taskId === dependsOnId) {
      return NextResponse.json(
        { error: "A task cannot depend on itself" },
        { status: 400 }
      );
    }

    const dep = await prisma.taskDependency.create({
      data: { taskId, dependsOnId },
    });
    return NextResponse.json(dep);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to create dependency" },
      { status: 500 }
    );
  }
}

/** 删除依赖 */
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const taskId = searchParams.get("taskId");
    const dependsOnId = searchParams.get("dependsOnId");

    if (!taskId || !dependsOnId) {
      return NextResponse.json(
        { error: "taskId and dependsOnId are required" },
        { status: 400 }
      );
    }

    await prisma.taskDependency.deleteMany({
      where: { taskId, dependsOnId },
    });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to delete dependency" },
      { status: 500 }
    );
  }
}
