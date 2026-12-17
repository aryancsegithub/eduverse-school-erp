import { NextResponse } from "next/server";
import { getSession } from "@/server/auth/session";
import { handleApiError } from "@/server/errors/api-error";

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ user: null }, { status: 401 });
    }
    return NextResponse.json({ user: session });
  } catch (error) {
    return handleApiError(error);
  }
}
