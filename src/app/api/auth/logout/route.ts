import { NextRequest, NextResponse } from "next/server";
import {
  destroySession,
  SESSION_COOKIE_NAME,
} from "@/server/auth/session";
import { handleApiError } from "@/server/errors/api-error";

export async function POST(req: NextRequest) {
  try {
    const rawToken = req.cookies.get(SESSION_COOKIE_NAME)?.value;
    await destroySession(rawToken);

    const response = NextResponse.json({ ok: true });
    response.cookies.delete(SESSION_COOKIE_NAME);
    return response;
  } catch (error) {
    return handleApiError(error);
  }
}
