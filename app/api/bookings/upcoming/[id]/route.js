import { currentUser } from "@/lib/session";
import { cancelUpcoming } from "@/lib/bookingsStore";
import { presentUpcoming } from "@/lib/presentBookings";

// DELETE → cancel one upcoming call; id "all" cancels every upcoming call
export async function DELETE(request, { params }) {
  const user = await currentUser();
  if (!user) return Response.json({ error: "Please log in." }, { status: 401 });
  const { id } = await params;
  const res = await cancelUpcoming(user.id, id);
  if (res.error) return Response.json({ error: "This call was already cancelled — refresh to see the latest." }, { status: 404 });
  return Response.json({ upcoming: presentUpcoming(res.bookings.upcoming) });
}
