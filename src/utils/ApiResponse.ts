import { NextResponse } from "next/server";

export async function apiResponse(
  message: string,
  status: number,
  obj?: unknown,
) {
  return NextResponse.json({ message, obj, success: true }, { status });
}
