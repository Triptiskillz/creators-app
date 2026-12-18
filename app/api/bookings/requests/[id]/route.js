import { currentUser } from "@/lib/session";
import { acceptRequest, declineRequest, undoDecline } from "@/lib/bookingsStore";
import { DECLINE_REASONS } from "@/lib/bookings";
import { presentRequests, presentUpcoming } from "@/lib/presentBookings";

// POST { action: "accept" | "decline" | "undo", reason?, message? }
export async function POST(request, { params }) {
  const user = await currentUser();
  if (!user) return Response.json({ error: "Please log in." }, { status: 401 });
  const { id } = await params;
  const { action, reason, message } = await request.json().catch(() => ({}));

  let res;
  if (action === "accept") res = await acceptRequest(user.id, id);
  else if (action === "decline") {
    if (reason != null && !DECLINE_REASONS.includes(reason)) return Response.json({ error: "Pick a reason from the list." }, { status: 400 });
    if (message != null && (typeof message !== "string" || message.length > 300)) return Response.json({ error: "Message can be at most 300 characters." }, { status: 400 });
    res = await declineRequest(user.id, id, { reason: reason || null, message: message || "" });
  } else if (action === "undo") res = await undoDecline(user.id, id);
  else return Response.json({ error: "Unknown action." }, { status: 400 });

  if (res.error) return Response.json({ error: "This request isn't waiting any more — refresh to see the latest." }, { status: 404 });
  const { requests, upcoming } = res.bookings;
  return Response.json({ requests: presentRequests(requests), upcoming: presentUpcoming(upcoming) });
}
