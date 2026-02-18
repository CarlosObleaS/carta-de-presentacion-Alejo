"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";

const API_URL = process.env.NEXT_PUBLIC_API_URL!;

export default function DashboardPage() {
  const router = useRouter();

  const [showSelector, setShowSelector] = useState(false);
  const [socials, setSocials] = useState<{ platform: string; url: string }[]>([]);

  const [avatar, setAvatar] = useState<string | null>(null);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);

  const [fullName, setFullName] = useState("");
  const [bio, setBio] = useState("");

  const [loading, setLoading] = useState(true);

  /* =======================
     HIDRATAR DESDE BACKEND
  ======================== */
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          setLoading(false);
          return;
        }

        const res = await fetch(`${API_URL}/api/profile/me`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!res.ok) {
          setLoading(false);
          return;
        }

        const data = await res.json();

        if (data.profile) {
          setFullName(data.profile.full_name || "");
          setBio(data.profile.bio || "");

          if (data.profile.avatar) {
            setAvatar(`${API_URL}${data.profile.avatar}`);
          }

          setSocials(data.socials || []);
        }

        setLoading(false);
      } catch (error) {
        console.error("Error loading profile:", error);
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const goToProfile = () => {
    router.push("/dashboard/profile");
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setAvatarFile(file);
    setAvatar(URL.createObjectURL(file));
  };

  const handleSave = async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      alert("No estás autenticado");
      return;
    }

    if (!fullName) {
      alert("El nombre es obligatorio");
      return;
    }

    try {
      const formData = new FormData();
      formData.append("full_name", fullName);
      formData.append("bio", bio);
      formData.append("socials", JSON.stringify(socials));

      if (avatarFile) {
        formData.append("avatar", avatarFile);
      }

      const res = await fetch(`${API_URL}/api/profile`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      if (!res.ok) {
        const err = await res.json();
        alert(err.message || "Error guardando perfil");
        return;
      }

      const data = await res.json();

      window.location.href = `/dashboard/preview?username=${data.username}`;
    } catch (error) {
      console.error(error);
      alert("Error de conexión con el servidor");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-white">
        Cargando perfil...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg-main)] flex items-center justify-center px-4">
      <div className="relative w-full max-w-lg border border-[var(--border-soft)] rounded-2xl shadow-2xl">

        {/* HEADER */}
        <div className="flex items-center justify-between px-8 py-6 border-b border-[var(--border-soft)]">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-[#111] overflow-hidden">
              <Image
                src={avatar ?? "/avatar-placeholder.svg"}
                alt="avatar"
                width={56}
                height={56}
                className="object-cover"
                unoptimized
              />
            </div>

            <div>
              <p className="text-xs tracking-widest text-[var(--text-muted)]">
                HOLA
              </p>
              <p className="text-[var(--gold)] text-lg font-medium">
                {fullName || "Usuario"}
              </p>
            </div>
          </div>

          <button
            onClick={goToProfile}
            className="text-[var(--text-muted)] hover:text-[var(--gold)] transition text-xl"
          >
            ⋮
          </button>
        </div>

        {/* CAMBIAR FOTO */}
        <div className="px-8 pt-4">
          <label className="text-xs tracking-widest text-[var(--gold)] cursor-pointer">
            CAMBIAR FOTO
            <input
              type="file"
              accept="image/*"
              onChange={handleAvatarChange}
              className="hidden"
            />
          </label>
        </div>

        {/* CONTENIDO */}
        <div className="px-8 py-8 space-y-8 text-[var(--text-primary)]">
          <p className="text-sm tracking-widest text-[var(--gold)]">
            PERFIL
          </p>

          <div className="space-y-4">
            <input
              placeholder="Nombres y apellidos *"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full bg-transparent border border-[var(--border-soft)] rounded-md px-4 py-3 text-sm outline-none focus:border-[var(--gold)]"
            />

            <textarea
              placeholder="Descripción profesional"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full bg-transparent border border-[var(--border-soft)] rounded-md px-4 py-3 text-sm outline-none focus:border-[var(--gold)] resize-none h-24"
            />
          </div>

          {/* REDES */}
          <div className="space-y-4">
            {socials.map((social, index) => (
              <div key={index} className="flex gap-3">
                <input
                  placeholder={social.platform}
                  value={social.url}
                  onChange={(e) => {
                    const updated = [...socials];
                    updated[index].url = e.target.value;
                    setSocials(updated);
                  }}
                  className="flex-1 bg-transparent border border-[var(--border-soft)] rounded-md px-4 py-3 text-sm outline-none focus:border-[var(--gold)]"
                />
                <button
                  type="button"
                  onClick={() =>
                    setSocials(socials.filter((_, i) => i !== index))
                  }
                  className="text-red-500 text-lg px-1"
                >
                  ✕
                </button>
              </div>
            ))}

            {showSelector && (
              <select
                autoFocus
                onChange={(e) => {
                  if (!e.target.value) return;
                  setSocials([...socials, { platform: e.target.value, url: "" }]);
                  setShowSelector(false);
                }}
                className="w-full bg-[#111] border border-[var(--border-soft)] rounded-md px-4 py-3 text-sm text-white outline-none focus:border-[var(--gold)]"
              >
                <option value="">Selecciona una red social</option>
                <option value="whatsapp">WhatsApp</option>
                <option value="instagram">Instagram</option>
                <option value="facebook">Facebook</option>
                <option value="linkedin">LinkedIn</option>
                <option value="tiktok">TikTok</option>
                <option value="gmail">Gmail</option>
                <option value="website">Sitio web</option>
              </select>
            )}

            {!showSelector && (
              <button
                type="button"
                onClick={() => setShowSelector(true)}
                className="w-full border border-[var(--border-soft)] rounded-md py-3 text-[var(--text-muted)] hover:text-[var(--gold)] transition text-lg"
              >
                +
              </button>
            )}
          </div>
        </div>

        <div className="px-8 pb-6">
          <button
            type="button"
            onClick={handleSave}
            className="w-full bg-[var(--gold)] text-black font-medium py-3 rounded-md text-sm"
          >
            Guardar
          </button>
        </div>

      </div>
    </div>
  );
}
