import { checkLogin, publicUser } from "@/lib/users";
import { startSession } from "@/lib/session";
import { isValidEmail } from "@/lib/validate";
import { getBookings } from "@/lib/bookingsStore";

// POST { email, password } → { user } and sets the session cookie
export async function POST(request) {
  const { email, password } = await request.json().catch(() => ({}));
  if (!isValidEmail(email)) return Response.json({ field: "email", error: "Please enter a valid email address." }, { status: 400 });
  if (!password) return Response.json({ field: "password", error: "Password is required." }, { status: 400 });

  const res = await checkLogin(email, password);
  if (res.error === "noaccount") return Response.json({ field: "email", error: "noaccount" }, { status: 404 });
  if (res.error) return Response.json({ field: "password", error: "Incorrect password. Please try again." }, { status: 401 });

  await startSession(res.user.id);
  const { setUp } = await getBookings(res.user.id);
  return Response.json({ user: publicUser(res.user), bookingsSetUp: setUp });
}
