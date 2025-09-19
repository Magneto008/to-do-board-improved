import { cookieTokenKey } from "@/app/constants";
import dbConnect from "@/app/lib/dbConnect";
import { UserTasks } from "@/app/lib/Model/userTasks";
import { NextRequest, NextResponse } from "next/server";
import jwt from "jsonwebtoken";

const secret = process.env.JWT_SECRET!;

function getUserIdFromToken(req: NextRequest): string | null {
  const token = req.cookies.get(cookieTokenKey)?.value;
  if (!token) return null;

  try {
    const decoded = jwt.verify(token, secret) as { userId: string };
    return decoded.userId;
  } catch (err) {
    console.error("JWT verification failed:", err);
    return null;
  }
}

export async function GET(request: NextRequest) {
  try {
    await dbConnect();

    const userId = getUserIdFromToken(request);
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userTasks = await UserTasks.findOne({ userId });
    return NextResponse.json(userTasks?.tasks ?? [], { status: 200 });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Failed to fetch tasks" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    await dbConnect();

    const userId = getUserIdFromToken(request);
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { text, status } = await request.json();
    if (!text || !status) {
      return NextResponse.json(
        { error: "Text and status are required" },
        { status: 400 }
      );
    }

    const updatedTasks = await UserTasks.findOneAndUpdate(
      { userId },
      { $push: { tasks: { text, status } } },
      { returnDocument: "after", upsert: true }
    );

    return NextResponse.json(updatedTasks, { status: 200 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to add task" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    await dbConnect();

    const userId = getUserIdFromToken(request);
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { taskId } = await request.json();
    if (!taskId) {
      return NextResponse.json(
        { error: "TaskID is required" },
        { status: 400 }
      );
    }

    const updatedTasks = await UserTasks.findOneAndUpdate(
      { userId },
      { $pull: { tasks: { _id: taskId } } },
      { returnDocument: "after" }
    );

    return NextResponse.json(updatedTasks, { status: 200 });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Failed to delete task" },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    await dbConnect();

    const userId = getUserIdFromToken(request);
    if (!userId)
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { taskId, status } = await request.json();
    if (!taskId || !status) {
      return NextResponse.json(
        { error: "TaskId and status are required" },
        { status: 400 }
      );
    }

    const updatedTasks = await UserTasks.findOneAndUpdate(
      { userId, "tasks._id": taskId },
      { $set: { "tasks.$.status": status } },
      { returnDocument: "after" }
    );

    return NextResponse.json(updatedTasks, { status: 200 });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Failed to update task" },
      { status: 500 }
    );
  }
}
