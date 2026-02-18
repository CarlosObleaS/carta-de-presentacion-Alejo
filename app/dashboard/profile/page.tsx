"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";

export default function ProfilePage() {
  const router = useRouter();

  const [user, setUser] = useState<any>(null);
  const [daysLeft, setDaysLeft] = useState<number | null>(null);
  const [avatar, setAvatar] = useState<string | null>(null);

  const [fullName, setFullName] = useState("");
  const [bio, setBio] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);

  /* ================= AUTH ================= */

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/auth");
      return;
    }

    fetch("http://localhost:4000/api/auth/me", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        if (!res.ok) throw new Error("Unauthorized");
        return res.json();
      })
      .then((data) => {
        setUser(data);
        setFullName(data.name || "");
        setAvatar(data.avatar || null);

        if (data.trial_ends_at) {
          const trialEnd = new Date(data.trial_ends_at);
          const today = new Date();
          setDaysLeft(
            Math.ceil(
              (trialEnd.getTime() - today.getTime()) /
                (1000 * 60 * 60 * 24)
            )
          );
        }
      })
      .catch(() => {
        localStorage.removeItem("token");
        router.push("/auth");
      });
  }, [router]);

  const logout = () => {
    localStorage.removeItem("token");
    router.push("/auth");
  };

  /* ================= AVATAR ================= */

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatar(URL.createObjectURL(file));
  };

  /* ================= GUARDAR PERFIL ================= */

  const handleSave = async () => {
    const token = localStorage.getItem("token");
    if (!token) return router.push("/auth");

    const formData = new FormData();
    formData.append("full_name", fullName);
    formData.append("bio", bio);

    const file = fileInputRef.current?.files?.[0];
    if (file) formData.append("avatar", file);

    try {
      const res = await fetch("http://localhost:4000/api/profile", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.message || "Error al guardar");
        return;
      }

      alert("Perfil guardado correctamente ✅");
    } catch {
      alert("Error de conexión");
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-[var(--bg-main)] flex items-center justify-center text-[var(--text-muted)]">
        Cargando perfil...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg-main)] flex items-center justify-center px-4">
      <div className="w-full max-w-lg border border-[var(--border-soft)] rounded-2xl shadow-2xl overflow-hidden">

        {/* HEADER */}
        <div className="flex items-center justify-between px-8 py-6 border-b border-[var(--border-soft)]">
          <div
            onClick={handleAvatarClick}
            className="relative w-14 h-14 rounded-full bg-[#111] overflow-hidden cursor-pointer group"
          >
            <Image
              src={avatar || "/avatar-placeholder.svg"}
              alt="avatar"
              fill
              className="object-cover"
            />
            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center">
              <span className="text-xs text-[var(--gold)] tracking-widest">
                CAMBIAR
              </span>
            </div>
          </div>

          <button
            onClick={() => router.push("/dashboard")}
            className="text-xs tracking-widest text-[var(--text-muted)] hover:text-[var(--gold)] transition"
          >
            ← VOLVER
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleAvatarChange}
          />
        </div>

        {/* CONTENIDO */}
        <div className="px-8 py-8 space-y-8 text-[var(--text-primary)]">

          {/* DATOS */}
          <div className="space-y-3">
            <p className="text-sm tracking-widest text-[var(--gold)]">
              PERFIL
            </p>

            <input
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Nombre completo"
              className="w-full bg-transparent border border-[var(--border-soft)] rounded-md px-4 py-3 text-sm"
            />

            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Biografía"
              className="w-full bg-transparent border border-[var(--border-soft)] rounded-md px-4 py-3 text-sm"
            />

            <input
              disabled
              value={user.email}
              className="w-full bg-transparent border border-[var(--border-soft)] rounded-md px-4 py-3 text-sm text-[var(--text-muted)]"
            />
          </div>

          {/* PROMO */}
          <div className="border border-[var(--border-soft)] rounded-xl p-4 text-center">
            {daysLeft && daysLeft > 0 ? (
              <p className="text-sm">
                Te quedan{" "}
                <span className="text-[var(--gold)] font-medium">
                  {daysLeft} días
                </span>{" "}
                gratis
              </p>
            ) : (
              <p className="text-sm text-[var(--text-muted)]">
                Promoción finalizada
              </p>
            )}
          </div>

          {/* GUARDAR */}
          <button
            onClick={handleSave}
            className="w-full bg-[var(--gold)] text-black font-medium py-3 rounded-md text-sm"
          >
            Guardar cambios
          </button>

          {/* LOGOUT */}
          <button
            onClick={logout}
            className="w-full border border-red-500 text-red-500 hover:bg-red-500 hover:text-black transition py-3 rounded-md text-sm"
          >
            Cerrar sesión
          </button>
        </div>
      </div>
    </div>
  );
}
