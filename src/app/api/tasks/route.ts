import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import type { TaskStatus } from "@/types";

const VALID_STATUSES: TaskStatus[] = ["TODO", "WIP", "DONE", "BLOCKED"];

export async function GET() {
  try {
    const tasks = await prisma.task.findMany({
      orderBy: [{ createdAt: "asc" }],
      include: {
        dependencies: true,
        dependents: true,
      },
    });
    return NextResponse.json(tasks);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch tasks" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { title, description, status, x, y, progress } = body;

    if (!title || !title.trim()) {
      return NextResponse.json(
        { error: "Title is required" },
        { status: 400 }
      );
    }

    const finalStatus =
      status && VALID_STATUSES.includes(status) ? status : "TODO";

    const task = await prisma.task.create({
      data: {
        title: title.trim(),
        description: description ?? "",
        status: finalStatus,
        x: typeof x === "number" ? x : 0,
        y: typeof y === "number" ? y : 0,
        progress: typeof progress === "number" ? progress : 0,
      },
      include: { dependencies: true, dependents: true },
    });

    return NextResponse.json(task);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to create task" },
      { status: 500 }
    );
  }
}
