import { createUser, publicUser } from "@/lib/users";
import { startSession } from "@/lib/session";
import { isStrongPassword, isValidEmail } from "@/lib/validate";

// POST { email, password } → creates the user in data/users.json and logs them in
export async function POST(request) {
  const { email, password } = await request.json().catch(() => ({}));
  if (!isValidEmail(email)) return Response.json({ field: "email", error: "Please enter a valid email address." }, { status: 400 });
  if (!isStrongPassword(password)) {
    return Response.json({ field: "password", error: "Password is too weak. Use 8+ characters with letters, numbers & symbols." }, { status: 400 });
  }

  const res = await createUser(email, password);
  if (res.error === "exists") return Response.json({ field: "email", error: "exists" }, { status: 409 });

  await startSession(res.user.id);
  return Response.json({ user: publicUser(res.user) }, { status: 201 });
}
