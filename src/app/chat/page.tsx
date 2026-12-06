"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { ChatScreen } from "@/components/chat/ChatScreen";
import { useAppStore, useHydrated } from "@/lib/store";

export default function ChatPage() {
  const router = useRouter();
  const hydrated = useHydrated();
  const profile = useAppStore((s) => s.profile);

  useEffect(() => {
    if (hydrated && !profile) router.replace("/onboarding");
  }, [hydrated, profile, router]);

  if (!hydrated || !profile) {
    return <p className="p-6 text-sm text-gray-500">Loading…</p>;
  }
  return <ChatScreen profile={profile} />;
}