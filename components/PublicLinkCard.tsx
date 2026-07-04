import { BarChart3 } from "lucide-react";
import type { PublicLink } from "@/lib/server-utils";

export default function PublicLinkCard({ link }: { link: PublicLink }) {
  return (
    <a
      href={`/api/click/${link.id}?url=${encodeURIComponent(link.url)}`}
      className="group flex items-center justify-between rounded-xl border border-gray-600 bg-night px-5 py-4 transition-all hover:border-primary hover:shadow-[0_0_12px_rgba(221,4,38,0.3)]"
    >
      <span className="font-semibold text-white group-hover:underline group-hover:decoration-primary group-hover:underline-offset-4">
        {link.title}
      </span>
      <span className="flex items-center gap-1 text-xs text-gray-300">
        <BarChart3 size={12} />
        {link.clicks ?? 0}
      </span>
    </a>
  );
}
