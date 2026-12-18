import ResetRequestForm from "./ResetRequestForm";

// 3b-recovery-1 — Reset Password (Request) — ACC-006
export default async function Page({ searchParams }) {
  const { email = "" } = await searchParams;
  return <ResetRequestForm initialEmail={email} />;
}
