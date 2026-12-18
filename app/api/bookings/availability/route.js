import { currentUser } from "@/lib/session";
import { availabilityError, saveAvailability } from "@/lib/bookingsStore";

// PUT { hours, enabled, unavailable, rules, timezone, prices } → saves availability & pricing
export async function PUT(request) {
  const user = await currentUser();
  if (!user) return Response.json({ error: "Please log in." }, { status: 401 });
  const body = await request.json().catch(() => null);
  const error = availabilityError(body);
  if (error) return Response.json({ error }, { status: 400 });
  const { bookings } = await saveAvailability(user.id, body);
  return Response.json({ availability: bookings.availability, setUp: bookings.setUp });
}
