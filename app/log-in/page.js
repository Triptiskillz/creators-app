import LogInForm from "./LogInForm";

// Log in with email + password (returning creators)
export default async function Page({ searchParams }) {
  const { email = "" } = await searchParams;
  return <LogInForm initialEmail={email} />;
}
