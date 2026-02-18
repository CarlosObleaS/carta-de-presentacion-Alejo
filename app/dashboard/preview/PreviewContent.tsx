"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

interface Social {
  platform: string;
  url: string;
}

interface PublicProfileResponse {
  profile: {
    full_name: string;
    bio: string;
    avatar: string | null;
  };
  socials: Social[];
}

const API_URL = process.env.NEXT_PUBLIC_API_URL!;

const icons: Record<string, string> = {
  whatsapp: "/icons/whatsapp.svg",
  instagram: "/icons/instagram.svg",
  facebook: "/icons/facebook.svg",
  linkedin: "/icons/linkedin.svg",
  tiktok: "/icons/tiktok.svg",
  gmail: "/icons/gmail.svg",
  website: "/icons/website.svg",
};

export default function PreviewContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [profile, setProfile] =
    useState<PublicProfileResponse["profile"] | null>(null);
  const [socials, setSocials] = useState<Social[]>([]);

  const username = searchParams.get("username");

  // 🔥 Generamos profileUrl directamente (sin estado)
  const profileUrl = username
    ? `http://localhost:3000/p/${username}`
    : null;

  useEffect(() => {
    if (!username) return;

    const fetchProfile = async () => {
      try {
        const res = await fetch(
          `${API_URL}/api/profile/public/${username}`
        );

        if (!res.ok) return;

        const data: PublicProfileResponse = await res.json();

        setProfile(data.profile);
        setSocials(data.socials);
      } catch (err) {
        console.error(err);
      }
    };

    fetchProfile();
  }, [username]);

  const handleQrClick = async () => {
    if (!profileUrl) return;

    const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(
      profileUrl
    )}`;

    const res = await fetch(qrUrl);
    const blob = await res.blob();

    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${username}-qr.png`;
    a.click();

    window.URL.revokeObjectURL(url);

    setTimeout(() => router.push(`/p/${username}`), 500);
  };

  if (!username) {
    return (
      <div className="min-h-screen flex items-center justify-center text-white">
        Username no encontrado
      </div>
    );
  }

  const avatarUrl = profile?.avatar
    ? `${API_URL}/${profile.avatar.replace(/^\/+/, "")}`
    : "/avatar-placeholder.svg";

  return (
    <div className="min-h-screen bg-[var(--bg-main)] flex items-center justify-center px-6">
      <div className="border border-[var(--border-soft)] rounded-2xl p-10 shadow-2xl w-full max-w-3xl">

        {/* HEADER */}
        <div className="flex flex-col md:flex-row md:justify-between items-center gap-8">

          {/* IZQUIERDA */}
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 bg-[#111] flex items-center justify-center rounded-lg">
              <img
                src={avatarUrl}
                alt="avatar"
                className="max-w-full max-h-full object-contain"
              />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-white">
                {profile?.full_name || username}
              </h1>
              <p className="text-sm text-[var(--text-muted)]">
                {profile?.bio || "Profesional"}
              </p>
            </div>
          </div>

          {/* 🔥 QR (corregido con <img>) */}
          {profileUrl && (
            <div
              onClick={handleQrClick}
              className="w-52 h-52 bg-white rounded-xl flex items-center justify-center shadow-lg border-4 border-[var(--gold)] cursor-pointer hover:scale-105 transition"
            >
              <img
                src={`https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(
                  profileUrl
                )}`}
                alt="QR Code"
                className="w-44 h-44 object-contain"
              />
            </div>
          )}

        </div>

        {/* REDES */}
        <div className="flex justify-center gap-8 mt-10 flex-wrap">
          {socials.map((s, i) =>
            icons[s.platform] ? (
              <a
                key={i}
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                className="w-14 h-14 flex items-center justify-center rounded-full bg-[var(--gold)] border-2 border-[var(--gold)] shadow-md hover:scale-110 transition"
              >
                <img
                  src={icons[s.platform]}
                  alt={s.platform}
                  className="w-6 h-6 brightness-0 invert"
                />
              </a>
            ) : null
          )}
        </div>

        {/* BOTON */}
        <div className="mt-10">
          <button
            onClick={() => router.push("/dashboard")}
            className="w-full border border-[var(--border-soft)] rounded-md py-3 text-sm text-[var(--text-muted)] hover:text-[var(--gold)] transition"
          >
            ← Volver al dashboard
          </button>
        </div>

      </div>
    </div>
  );
}
