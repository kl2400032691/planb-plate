"use client";

import Link from "next/link";
import { useAppStore, useHydrated } from "@/lib/store";

const BUTTON =
  "inline-block rounded-lg bg-orange-500 px-6 py-3 font-medium text-white hover:bg-orange-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-700";

export default function Home() {
  const hydrated = useHydrated();
  const profile = useAppStore((s) => s.profile);

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center gap-6 p-6 text-center">
      <h1 className="text-4xl font-bold text-orange-600">PlanB Plate</h1>
      <p className="text-gray-600">
        Bad mess day? We spot it and help you pick a Plan B within your budget.
      </p>
      {hydrated && (
        <Link href={profile ? "/chat" : "/onboarding"} className={BUTTON}>
          {profile ? "Continue" : "Get started"}
        </Link>
      )}
    </main>
  );
}