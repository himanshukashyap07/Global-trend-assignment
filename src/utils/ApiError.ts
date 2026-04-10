import { NextResponse } from "next/server";

export async function apiError(error: string, status: number, obj?: unknown) {
  return NextResponse.json({ error, obj, success: false }, { status });
}
