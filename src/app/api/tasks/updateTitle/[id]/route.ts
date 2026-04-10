import type { NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { authOption } from "@/app/api/auth/[...nextauth]/options";
import dbConnect from "@/lib/dbConnect";
import Task from "@/models/Task";
import { TitleValidationSchema } from "@/schemas/TaskValidationSchema";
import { apiError } from "@/utils/ApiError";
import { apiResponse } from "@/utils/ApiResponse";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await getServerSession(authOption);
  if (!session || !session.user) {
    return apiError("Unauthorized request", 401);
  }
  try {
    const { id } = await params;
    if (!id) {
      return apiError("Task ID is required", 400);
    }
    const body = await req.json();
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
    const updatedTask = await Task.findByIdAndUpdate(
      id,
      {
        $set: { title },
      },
      {
        new: true,
      },
    );
    if (!updatedTask) {
      return apiError("Task not found", 404);
    }
    return apiResponse("Task updated successfully", 200, updatedTask);
  } catch (error) {
    return apiError("Failed to update task, Internal server error", 500, error);
  }
}
