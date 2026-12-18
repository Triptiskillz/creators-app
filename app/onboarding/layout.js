import { redirect } from "next/navigation";
import { currentUser } from "@/lib/session";

// Onboarding (profile, website) is only for a logged-in user.
export default async function OnboardingLayout({ children }) {
  if (!(await currentUser())) redirect("/log-in");
  return children;
}
