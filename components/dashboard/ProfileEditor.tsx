"use client";

import { useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { updateProfile, type UserProfile } from "@/lib/profile";

interface ProfileEditorProps {
  profile: UserProfile;
  onProfileUpdate: (profile: UserProfile) => void;
}

export default function ProfileEditor({ profile, onProfileUpdate }: ProfileEditorProps) {
  const { user } = useAuth();
  const [displayName, setDisplayName] = useState(profile.displayName);
  const [bio, setBio] = useState(profile.bio);
  const [avatarURL, setAvatarURL] = useState(profile.avatarURL);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    try {
      await updateProfile(user.uid, { displayName, bio, avatarURL });
      onProfileUpdate({ ...profile, displayName, bio, avatarURL });
    } catch (err) {
      console.error("Failed to update profile:", err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rounded-xl border border-gray-300 p-6">
      <div className="flex items-center gap-6 mb-6">
        <div className="h-20 w-20 rounded-full bg-gray-100 overflow-hidden flex items-center justify-center shrink-0">
          {avatarURL ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={avatarURL} alt="Avatar" className="h-full w-full object-cover" />
          ) : (
            <span className="text-2xl font-bold text-gray-600">
              {displayName?.[0]?.toUpperCase() || "?"}
            </span>
          )}
        </div>
        <div>
          <p className="font-semibold text-night">@{profile.username}</p>
          <p className="text-sm text-gray-600">linkspace.co/{profile.username}</p>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-600 mb-1">Display Name</label>
          <input
            type="text"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-4 py-2 text-night focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-600 mb-1">Avatar URL</label>
          <input
            type="url"
            value={avatarURL}
            onChange={(e) => setAvatarURL(e.target.value)}
            placeholder="https://example.com/photo.jpg"
            className="w-full rounded-lg border border-gray-300 px-4 py-2 text-night focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-600 mb-1">Bio</label>
          <textarea
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            rows={3}
            className="w-full rounded-lg border border-gray-300 px-4 py-2 text-night focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary resize-none"
          />
        </div>
        <button
          onClick={handleSave}
          disabled={saving}
          className="self-start rounded-lg bg-primary px-6 py-2 text-sm font-semibold text-white hover:bg-primary-shade-1 transition-colors disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save Profile"}
        </button>
      </div>
    </div>
  );
}
