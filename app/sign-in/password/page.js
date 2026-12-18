import { redirect } from "next/navigation";
import PasswordForm from "./PasswordForm";

// 3b — Continue with Email (Existing Account) — ACC-001
export default async function Page({ searchParams }) {
  const { email = "" } = await searchParams;
  // Opened without an email (e.g. a bookmark) → start from the form instead of showing a demo address
  if (!email) redirect("/sign-in");
  return <PasswordForm email={email} />;
}
