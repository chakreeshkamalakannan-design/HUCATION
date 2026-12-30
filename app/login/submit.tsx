"use client";
import { useFormStatus } from "react-dom";

export default function Submit({ intent, className, label }: { intent: string; className: string; label: string }) {
  const { pending, data } = useFormStatus();
  return (
    <button className={className} name="intent" value={intent} disabled={pending}>
      {pending && data?.get("intent") === intent ? "Please wait…" : label}
    </button>
  );
}
