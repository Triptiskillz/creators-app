import { redirect } from "next/navigation";
import { currentUser } from "@/lib/session";

// The Home page needs a logged-in creator with a profile.
export default async function HomeLayout({ children }) {
  const user = await currentUser();
  if (!user) redirect("/log-in");
  if (!user.profile) redirect("/onboarding/profile");
  return children;
}
