import { currentUser } from "@/lib/session";
import { getBookings } from "@/lib/bookingsStore";
import { presentRequests, presentUpcoming } from "@/lib/presentBookings";

// GET → the logged-in creator's bookings (availability, requests, upcoming calls…)
export async function GET() {
  const user = await currentUser();
  if (!user) return Response.json({ error: "Please log in." }, { status: 401 });
  const { declined, ...b } = await getBookings(user.id);
  return Response.json({
    ...b,
    requests: presentRequests(b.requests),
    upcoming: presentUpcoming(b.upcoming),
    bookingPath: `/c/${user.profile?.username || ""}`,
  });
}
