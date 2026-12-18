import { redirect } from "next/navigation";
import CreatePasswordForm from "./CreatePasswordForm";

// 3c — Continue with Email (New Account) — ACC-001
export default async function Page({ searchParams }) {
  const { email = "" } = await searchParams;
  // Opened without an email (e.g. a bookmark) → start from the form instead of showing a demo address
  if (!email) redirect("/sign-in");
  return <CreatePasswordForm email={email} />;
}
