import { redirect } from "next/navigation";
import LofiPage from "@/components/LofiPage";
import { currentUser } from "@/lib/session";

// "Landing Page — Lo-Fi (Dummy)" from Figma for visitors. "Join as a Creator" opens 3a.
// A logged-in creator goes to Home (the "Landing Page for first time users").
export default async function Landing() {
  const user = await currentUser();
  if (user?.profile) redirect("/home");
  if (user) redirect("/onboarding/profile");
  return <LofiPage interactive />;
}
