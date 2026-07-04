import Link from "next/link";

export default function Home() {
  return (
    <div className="flex flex-col flex-1 items-center justify-center bg-bg text-night">
      <main className="flex flex-1 w-full max-w-3xl flex-col items-center justify-center gap-8 px-6 text-center">
        <h1 className="text-5xl font-[family-name:var(--font-heading)]">
          Link<span className="text-primary">Space</span>
        </h1>
        <p className="max-w-md text-lg text-gray-600">
          Your link in bio. One page, all your links. Share everything you are.
        </p>
        <div className="flex gap-4">
          <Link
            href="/signup"
            className="rounded-lg bg-primary px-8 py-3 text-white font-semibold hover:bg-primary-shade-1 transition-colors"
          >
            Get Started
          </Link>
          <Link
            href="/login"
            className="rounded-lg border border-gray-300 px-8 py-3 font-semibold text-night hover:bg-gray-100 transition-colors"
          >
            Log In
          </Link>
        </div>
      </main>
    </div>
  );
}
