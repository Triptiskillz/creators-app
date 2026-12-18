import { findByEmail } from "@/lib/users";
import { isValidEmail } from "@/lib/validate";

// POST { email } → { exists }  — decides between log in and sign up
export async function POST(request) {
  const { email } = await request.json().catch(() => ({}));
  if (!isValidEmail(email)) return Response.json({ error: "Please enter a valid email address." }, { status: 400 });
  return Response.json({ exists: !!(await findByEmail(email)) });
}
