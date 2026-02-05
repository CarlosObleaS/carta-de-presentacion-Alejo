"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";

export default function ProfilePage() {
  const router = useRouter();

  const [user, setUser] = useState<any>(null);
  const [daysLeft, setDaysLeft] = useState<number | null>(null);
  const [avatar, setAvatar] = useState<string | null>(null);

  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvc, setCvc] = useState("");

  const [cardNumberError, setCardNumberError] = useState<string | null>(null);
  const [expiryError, setExpiryError] = useState<string | null>(null);
  const [cvcError, setCvcError] = useState<string | null>(null);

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
      .then(res => {
        if (!res.ok) throw new Error("Unauthorized");
        return res.json();
      })
      .then(data => {
        setUser(data);
        setAvatar(data.avatar_url || null);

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

  /* ================= TARJETA ================= */

  const handleCardNumber = (value: string) => {
    const clean = value.replace(/\D/g, "").slice(0, 16);
    const formatted = clean.replace(/(.{4})/g, "$1 ").trim();
    setCardNumber(formatted);
  };

  const validateCardNumber = () => {
    if (cardNumber.replace(/\s/g, "").length !== 16) {
      setCardNumberError("Debe tener 16 dígitos");
    } else setCardNumberError(null);
  };

  const handleExpiry = (value: string) => {
    let clean = value.replace(/\D/g, "").slice(0, 4);
    if (clean.length >= 3) {
      const month = clean.slice(0, 2);
      if (Number(month) < 1 || Number(month) > 12) return;
      clean = `${month}/${clean.slice(2)}`;
    }
    setExpiry(clean);
  };

  const validateExpiry = () => {
    if (!/^\d{2}\/\d{2}$/.test(expiry)) {
      setExpiryError("Formato inválido (MM/AA)");
    } else setExpiryError(null);
  };

  const handleCVC = (value: string) => {
    setCvc(value.replace(/\D/g, "").slice(0, 4));
  };

  const validateCVC = () => {
    if (cvc.length < 3) {
      setCvcError("Mínimo 3 dígitos");
    } else setCvcError(null);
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
              CUENTA
            </p>
            <input
              disabled
              value={user.name}
              className="w-full bg-transparent border border-[var(--border-soft)] rounded-md px-4 py-3 text-sm text-[var(--text-muted)]"
            />
            <input
              disabled
              value={user.email}
              className="w-full bg-transparent border border-[var(--border-soft)] rounded-md px-4 py-3 text-sm text-[var(--text-muted)]"
            />
          </div>

          {/* TARJETA */}
          <div className="border border-[var(--border-soft)] rounded-xl p-5 space-y-4">
            <p className="text-sm tracking-widest text-[var(--gold)]">
              MÉTODO DE PAGO
            </p>

            <div>
              <input
                placeholder="Número de tarjeta"
                value={cardNumber}
                onChange={(e) => handleCardNumber(e.target.value)}
                onBlur={validateCardNumber}
                className="w-full bg-transparent border border-[var(--border-soft)] rounded-md px-4 py-3 text-sm outline-none focus:border-[var(--gold)]"
              />
              {cardNumberError && (
                <p className="text-xs text-red-500 mt-1">
                  {cardNumberError}
                </p>
              )}
            </div>

            <div className="flex gap-3">
              <div className="flex-1">
                <input
                  placeholder="MM/AA"
                  value={expiry}
                  onChange={(e) => handleExpiry(e.target.value)}
                  onBlur={validateExpiry}
                  className="w-full bg-transparent border border-[var(--border-soft)] rounded-md px-4 py-3 text-sm outline-none focus:border-[var(--gold)]"
                />
                {expiryError && (
                  <p className="text-xs text-red-500 mt-1">
                    {expiryError}
                  </p>
                )}
              </div>

              <div className="flex-1">
                <input
                  placeholder="CVC"
                  value={cvc}
                  onChange={(e) => handleCVC(e.target.value)}
                  onBlur={validateCVC}
                  className="w-full bg-transparent border border-[var(--border-soft)] rounded-md px-4 py-3 text-sm outline-none focus:border-[var(--gold)]"
                />
                {cvcError && (
                  <p className="text-xs text-red-500 mt-1">
                    {cvcError}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* PROMO */}
          <div className="border border-[var(--border-soft)] rounded-xl p-4 text-center">
            {daysLeft && daysLeft > 0 ? (
              <p className="text-sm">
                🎁 Te quedan{" "}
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
          <button className="w-full bg-[var(--gold)] text-black font-medium py-3 rounded-md text-sm">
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
