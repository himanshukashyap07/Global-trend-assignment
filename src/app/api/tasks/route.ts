import type { NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import dbConnect from "@/lib/dbConnect";
import Task from "@/models/Task";
import { TitleValidationSchema } from "@/schemas/TaskValidationSchema";
import { apiError } from "@/utils/ApiError";
import { apiResponse } from "@/utils/ApiResponse";
import { authOption } from "../auth/[...nextauth]/options";

export async function GET() {
  const session = await getServerSession(authOption);
  if (!session || !session.user) {
    return apiError("Unauthorized request", 401);
  }
  try {
    await dbConnect();
    const userTasks = await Task.find({ userId: session.user._id }).sort({
      createdAt: -1,
    });
    if (!userTasks) {
      return apiError("No tasks found", 404);
    }

    return apiResponse("Task fetch successfully", 200, userTasks);
  } catch (error) {
    return apiError(
      "Failed to fetch tasks, Internal server Occured",
      500,
      error,
    );
  }
}

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOption);
  if (!session || !session.user) {
    return apiError("Unauthorized request", 401);
  }
  try {
    const body = await request.json();

    const validateTitle = TitleValidationSchema.safeParse({
      title: body.title,
    });

    if (!validateTitle.success) {
      return apiError(
        "Invalid title, Title must be a string and at least 3 characters long",
        400,
      );
    }

    const { title } = validateTitle.data;
    await dbConnect();
    const task = await Task.create({ title, userId: session.user._id });

    if (!task) {
      return apiError("Failed to create task", 500);
    }
    console.log(task);

    return apiResponse("Task created successfully", 201, task);
  } catch (error) {
    return apiError("Failed to create task, Internal server error", 500, error);
  }
}
