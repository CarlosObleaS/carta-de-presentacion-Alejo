import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen flex items-center justify-center">
      <Link
        href="/auth"
        className="text-4xl font-bold text-blue-600 hover:text-blue-800 transition cursor-pointer"
      >
        SaaS QR Cards
      </Link>
    </main>
  );
}
