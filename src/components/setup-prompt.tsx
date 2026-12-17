"use client";

import Link from "next/link";
import { UserCircle } from "lucide-react";

export function SetupPrompt({ feature }: { feature: string }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-border py-12 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
        <UserCircle className="h-6 w-6 text-primary" />
      </div>
      <h2 className="font-semibold">Set up your profile first</h2>
      <p className="mt-1 max-w-xs text-sm text-muted-foreground">
        Complete your profile to see your {feature}.
      </p>
      <Link
        href="/onboarding"
        className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-lg bg-primary px-5 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
      >
        Set Up Profile
      </Link>
    </div>
  );
}
