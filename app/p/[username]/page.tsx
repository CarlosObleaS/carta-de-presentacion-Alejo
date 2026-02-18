"use client";

import { useParams } from "next/navigation";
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

const API_URL = "http://localhost:4000";

const icons: Record<string, string> = {
  whatsapp: "/icons/whatsapp.svg",
  instagram: "/icons/instagram.svg",
  facebook: "/icons/facebook.svg",
  linkedin: "/icons/linkedin.svg",
  tiktok: "/icons/tiktok.svg",
  gmail: "/icons/gmail.svg",
  website: "/icons/website.svg",
};

export default function PublicProfile() {
  const params = useParams();
  const username = params?.username as string;

  const [profile, setProfile] =
    useState<PublicProfileResponse["profile"] | null>(null);
  const [socials, setSocials] = useState<Social[]>([]);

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

  if (!profile) {
    return (
      <div className="min-h-screen flex items-center justify-center text-white bg-black">
        Cargando perfil...
      </div>
    );
  }

  const avatarUrl = profile.avatar
    ? `${API_URL}/${profile.avatar.replace(/^\/+/, "")}`
    : "/avatar-placeholder.svg";

  return (
    <div className="min-h-screen bg-[var(--bg-main)] flex items-center justify-center px-6">
      <div className="border border-[var(--border-soft)] rounded-2xl p-10 shadow-2xl w-full max-w-3xl text-white">

        {/* FOTO + NOMBRE */}
        <div className="flex flex-col items-center text-center gap-4">

          <div className="w-28 h-28 bg-[#111] rounded-full overflow-hidden flex items-center justify-center border-4 border-[var(--gold)]">
            <img
              src={avatarUrl}
              alt="avatar"
              className="w-full h-full object-cover"
            />
          </div>

          <h1 className="text-3xl font-bold">
            {profile.full_name || username}
          </h1>

          <p className="text-[var(--text-muted)] max-w-md">
            {profile.bio}
          </p>

        </div>

        {/* REDES SOCIALES */}
        <div className="flex justify-center gap-8 mt-10 flex-wrap">
          {socials.map((s, i) =>
            icons[s.platform] ? (
              <a
                key={i}
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                className="w-14 h-14 flex items-center justify-center rounded-full bg-[var(--gold)] shadow-md hover:scale-110 transition"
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

      </div>
    </div>
  );
}
