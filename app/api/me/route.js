import { currentUser } from "@/lib/session";
import { publicUser } from "@/lib/users";

// GET → the logged-in user (no password hash), or 401
export async function GET() {
  const user = await currentUser();
  if (!user) return Response.json({ error: "Please log in." }, { status: 401 });
  return Response.json({ user: publicUser(user) });
}
