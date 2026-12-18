"use client";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "./Icons";

export default function BackButton() {
  const router = useRouter();
  return (
    <button type="button" className="back-btn" onClick={() => router.back()} aria-label="Back">
      <ArrowLeft />
    </button>
  );
}
