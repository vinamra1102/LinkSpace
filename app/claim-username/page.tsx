"use client";

import { useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { useRouter } from "next/navigation";
import { doc, runTransaction } from "firebase/firestore";
import { getFirebaseDb } from "@/lib/firebase";

export default function ClaimUsernamePage() {
  const { user, refreshUsernameStatus } = useAuth();
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const validateUsername = (value: string) => {
    return /^[a-zA-Z0-9_-]{3,20}$/.test(value);
  };

  const handleClaim = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setError("");
    if (!validateUsername(username)) {
      setError("Username must be 3-20 characters: letters, numbers, hyphens, underscores.");
      return;
    }

    setLoading(true);
    try {
      const db = getFirebaseDb();
      const normalizedUsername = username.toLowerCase();
      await runTransaction(db, async (transaction) => {
        const usernameRef = doc(db, "usernames", normalizedUsername);
        const usernameDoc = await transaction.get(usernameRef);

        if (usernameDoc.exists()) {
          throw new Error("Username is already taken.");
        }

        transaction.set(usernameRef, { uid: user.uid });
        transaction.set(doc(db, "users", user.uid), {
          username: normalizedUsername,
          displayName: user.displayName || normalizedUsername,
          bio: "",
          avatarURL: "",
          createdAt: new Date().toISOString(),
        });
      });

      await refreshUsernameStatus();
      router.push("/dashboard");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to claim username");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-1 items-center justify-center bg-bg px-4">
      <div className="w-full max-w-sm">
        <h1 className="text-3xl font-[family-name:var(--font-heading)] text-center mb-2">
          Pick your <span className="text-primary">username</span>
        </h1>
        <p className="text-center text-sm text-gray-600 mb-8">
          This will be your LinkSpace URL: linkspace.co/<strong>{username || "yourname"}</strong>
        </p>
        <form onSubmit={handleClaim} className="flex flex-col gap-4">
          <input
            type="text"
            placeholder="username"
            value={username}
            onChange={(e) => setUsername(e.target.value.toLowerCase())}
            required
            className="rounded-lg border border-gray-300 px-4 py-3 text-night focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
          />
          {error && <p className="text-sm text-primary">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="rounded-lg bg-primary px-4 py-3 font-semibold text-white hover:bg-primary-shade-1 transition-colors disabled:opacity-50"
          >
            {loading ? "Claiming..." : "Claim Username"}
          </button>
        </form>
      </div>
    </div>
  );
}
