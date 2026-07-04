"use client";

import { useEffect, useState, useCallback } from "react";
import { useAuth } from "@/lib/auth-context";
import AuthGuard from "@/components/AuthGuard";
import ProfileEditor from "@/components/dashboard/ProfileEditor";
import LinkList from "@/components/dashboard/LinkList";
import { fetchProfile, type UserProfile } from "@/lib/profile";
import { fetchLinks, type LinkItem } from "@/lib/links";
import { LogOut } from "lucide-react";
import Link from "next/link";
import DashboardSkeleton from "@/components/dashboard/Skeleton";

function DashboardContent() {
  const { user, signOut } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [links, setLinks] = useState<LinkItem[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    if (!user) return;
    try {
      const [profileData, linksData] = await Promise.all([
        fetchProfile(user.uid),
        fetchLinks(user.uid),
      ]);
      setProfile(profileData);
      setLinks(linksData);
    } catch (err) {
      console.error("Failed to load dashboard data:", err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  if (loading) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <p className="text-gray-600">Failed to load profile.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col bg-bg">
      <header className="border-b border-gray-300 px-6 py-4">
        <div className="mx-auto flex max-w-2xl items-center justify-between">
          <h1 className="text-xl font-[family-name:var(--font-heading)]">
            Link<span className="text-primary">Space</span>
          </h1>
          <div className="flex items-center gap-4">
            <Link
              href={`/${profile.username}`}
              target="_blank"
              className="text-sm text-gray-600 hover:text-night transition-colors"
            >
              View your page →
            </Link>
            <button
              onClick={signOut}
              className="flex items-center gap-1 text-sm text-gray-600 hover:text-primary transition-colors"
            >
              <LogOut size={16} />
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-2xl flex-1 px-6 py-8">
        <div className="flex flex-col gap-8">
          <ProfileEditor profile={profile} onProfileUpdate={setProfile} />
          <LinkList links={links} uid={user!.uid} onLinksChange={setLinks} />
        </div>
      </main>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <AuthGuard>
      <DashboardContent />
    </AuthGuard>
  );
}
