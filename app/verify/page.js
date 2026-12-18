import { redirect } from "next/navigation";
import OtpForm from "./OtpForm";
import { checkPhone } from "@/lib/phone";

// 3e — OTP Verification — ACC-004
export default async function Page({ searchParams }) {
  const { phone = "" } = await searchParams;
  // Don't show whatever was typed into the URL — only a valid, formatted number
  const res = checkPhone(phone);
  if (!res.ok) redirect("/sign-in");
  return <OtpForm phone={res.number} />;
}
