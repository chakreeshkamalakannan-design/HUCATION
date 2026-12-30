"use client";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function Refresh() {
  const router = useRouter();
  useEffect(() => {
    const t = setInterval(() => { if (!document.hidden) router.refresh(); }, 4000);
    return () => clearInterval(t);
  }, [router]);
  return null;
}
