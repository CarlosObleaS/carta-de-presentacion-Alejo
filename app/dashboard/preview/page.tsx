"use client";

import { useSearchParams } from "next/navigation";
import Image from "next/image";
import { useRouter } from "next/navigation";

export default function PreviewPage() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const username = searchParams.get("username");

  if (!username) {
    return <div className="text-white">Username no encontrado</div>;
  }

  const profileUrl =
    `https://personal-miller-hans-casting.trycloudflare.com/p/${username}`;

  return (
    <div className="min-h-screen bg-[var(--bg-main)] flex items-center justify-center px-4">
      <div className="border border-[var(--border-soft)] rounded-2xl p-10 shadow-2xl flex flex-col items-center gap-8 w-full max-w-sm">

        {/* QR */}
        <div className="w-56 h-56 bg-white rounded-xl flex items-center justify-center">
          <Image
            src={`https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(profileUrl)}`}
            alt="QR Code"
            width={200}
            height={200}
          />
        </div>

        <p className="text-sm text-[var(--text-muted)] tracking-widest text-center">
          {profileUrl}
        </p>

        <button
          onClick={() => router.push("/dashboard")}
          className="w-full border border-[var(--border-soft)] rounded-md py-3 text-sm text-[var(--text-muted)] hover:text-[var(--gold)] transition"
        >
          ← Volver al dashboard
        </button>
      </div>
    </div>
  );
}
