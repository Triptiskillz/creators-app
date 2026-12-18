import { redirect } from "next/navigation";
import CheckInbox from "./CheckInbox";

// 3b-recovery-2 — Check Your Inbox — ACC-006
export default async function Page({ searchParams }) {
  const { email = "" } = await searchParams;
  // Opened without an email (e.g. a bookmark) → start from the form instead of showing a demo address
  if (!email) redirect("/forgot-password");
  return <CheckInbox email={email} />;
}
