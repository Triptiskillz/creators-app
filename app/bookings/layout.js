import { redirect } from "next/navigation";
import { currentUser } from "@/lib/session";

// Every Bookings page needs a logged-in creator with a profile.
export default async function BookingsLayout({ children }) {
  const user = await currentUser();
  if (!user) redirect("/log-in");
  if (!user.profile) redirect("/onboarding/profile");
  return children;
}
