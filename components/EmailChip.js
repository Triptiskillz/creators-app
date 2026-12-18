import Link from "next/link";

export default function EmailChip({ email }) {
  return (
    <div className="email-chip">
      <span>{email}</span>
      <Link href="/sign-in" style={{ fontWeight: 600 }}>Edit</Link>
    </div>
  );
}
