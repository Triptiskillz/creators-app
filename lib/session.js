// Helpers for API routes: read/set the signed session cookie.
import { cookies } from "next/headers";
import { SESSION_COOKIE, findById, sessionUserId, sessionValue } from "./users";

export async function startSession(userId) {
  (await cookies()).set(SESSION_COOKIE, sessionValue(userId), {
    httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30,
    secure: process.env.NODE_ENV === "production",
  });
}

export async function endSession() {
  (await cookies()).delete(SESSION_COOKIE);
}

export async function currentUser() {
  const id = sessionUserId((await cookies()).get(SESSION_COOKIE)?.value);
  return id ? findById(id) : null;
}
