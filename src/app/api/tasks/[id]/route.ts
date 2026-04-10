import type { NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import dbConnect from "@/lib/dbConnect";
import Task from "@/models/Task";
import { apiError } from "@/utils/ApiError";
import { apiResponse } from "@/utils/ApiResponse";
import { authOption } from "../../auth/[...nextauth]/options";

export async function PATCH(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await getServerSession(authOption);
  if (!session || !session.user) {
    return apiError("Unauthorized request", 401);
  }
  try {
    const { id } = await params;
    await dbConnect();

    const task = await Task.findById(id);
    if (!task) {
      return apiError("Task not found", 404);
    }

    task.completed = !task.completed;
    await task.save();

    return apiResponse("Task updated successfully", 200, task);
  } catch (error) {
    return apiError("Failed to update task, Internal server error", 500, error);
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await getServerSession(authOption);
  if (!session || !session.user) {
    return apiError("Unauthorized request", 401);
  }
  try {
    const { id } = await params;
    await dbConnect();
    const task = await Task.findByIdAndDelete(id);
    if (!task) {
      return apiError("Task not found", 404);
    }
    return apiResponse("Task deleted successfully", 200, task);
  } catch (error) {
    console.log(error);

    return apiError("Failed to delete task, Internal server error", 500);
  }
}
