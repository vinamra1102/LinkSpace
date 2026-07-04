import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { resolveUsername } from "@/lib/server-utils";
import PublicLinkCard from "@/components/PublicLinkCard";

interface PageProps {
  params: Promise<{ username: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { username } = await params;
  const data = await resolveUsername(username);
  if (!data) return { title: "Not Found — LinkSpace" };

  return {
    title: `${data.profile.displayName} — LinkSpace`,
    description: data.profile.bio || `Check out ${data.profile.displayName}'s links on LinkSpace.`,
    openGraph: {
      title: `${data.profile.displayName} — LinkSpace`,
      description: data.profile.bio || `Check out ${data.profile.displayName}'s links on LinkSpace.`,
      images: data.profile.avatarURL ? [data.profile.avatarURL] : [],
      type: "profile",
    },
    twitter: {
      card: "summary",
      title: `${data.profile.displayName} — LinkSpace`,
      description: data.profile.bio || "",
    },
  };
}

export default async function ProfilePage({ params }: PageProps) {
  const { username } = await params;
  const data = await resolveUsername(username);
  if (!data) notFound();

  const { profile, links } = data;

  return (
    <div
      data-theme="night"
      className="flex flex-1 flex-col items-center bg-night text-white min-h-screen"
    >
      <main className="w-full max-w-md px-6 py-12 flex flex-col items-center">
        {profile.avatarURL ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={profile.avatarURL}
            alt={profile.displayName}
            width={96}
            height={96}
            className="h-24 w-24 rounded-full object-cover mb-4"
          />
        ) : (
          <div className="h-24 w-24 rounded-full bg-gray-600 flex items-center justify-center mb-4">
            <span className="text-3xl font-bold text-white">
              {profile.displayName?.[0]?.toUpperCase() || "?"}
            </span>
          </div>
        )}

        <h1 className="text-2xl font-[family-name:var(--font-heading)] mb-1">
          {profile.displayName}
        </h1>
        <p className="text-gray-300 text-sm mb-2">@{profile.username}</p>
        {profile.bio && (
          <p className="text-gray-300 text-center mb-8 max-w-sm">{profile.bio}</p>
        )}

        <div className="flex flex-col gap-3 w-full">
          {links.map((link) => (
            <PublicLinkCard key={link.id} link={link} />
          ))}
        </div>

        {links.length === 0 && (
          <p className="text-gray-600 mt-8">No links yet.</p>
        )}
      </main>

      <footer className="mt-auto py-6 text-center">
        <a
          href="/"
          className="text-sm text-gray-600 hover:text-primary transition-colors"
        >
          Powered by <span className="font-[family-name:var(--font-heading)]">LinkSpace</span>
        </a>
      </footer>
    </div>
  );
}
