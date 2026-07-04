"use client";

import { useAuth } from "@/lib/auth-context";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const { user, loading, hasUsername, checkingUsername } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading || checkingUsername) return;
    if (!user) {
      router.replace("/login");
    } else if (!hasUsername) {
      router.replace("/claim-username");
    }
  }, [user, loading, hasUsername, checkingUsername, router]);

  if (loading || checkingUsername) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  if (!user || !hasUsername) return null;

  return <>{children}</>;
}
