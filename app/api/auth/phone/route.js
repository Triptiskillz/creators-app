import { findOrCreateByPhone, publicUser } from "@/lib/users";
import { startSession } from "@/lib/session";
import { checkPhone } from "@/lib/phone";
import { CORRECT_OTP } from "@/lib/mock";
import { getBookings } from "@/lib/bookingsStore";

// POST { phone, code } → checks the code, then logs in (or signs up) by phone.
// No SMS is sent: the code is always 123456 until an SMS service is connected.
export async function POST(request) {
  const { phone, code } = await request.json().catch(() => ({}));
  const p = checkPhone(String(phone || ""));
  if (!p.ok) return Response.json({ error: p.error }, { status: 400 });
  if (code !== CORRECT_OTP) return Response.json({ error: "Incorrect code. Please try again." }, { status: 401 });

  const { user, created } = await findOrCreateByPhone(p.number);
  await startSession(user.id);
  const { setUp } = await getBookings(user.id);
  return Response.json({ user: publicUser(user), created, bookingsSetUp: setUp });
}
