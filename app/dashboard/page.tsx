"use client";

import { useEffect, useState } from "react";

export default function DashboardHome() {
  const [user, setUser] = useState<any>(null);
  const [daysLeft, setDaysLeft] = useState<number | null>(null);

  useEffect(() => {
    const token = localStorage.getItem("token");

    fetch("http://localhost:4000/api/auth/me", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        setUser(data);

        const trialEnd = new Date(data.trial_ends_at);
        const today = new Date();

        const diff = Math.ceil(
          (trialEnd.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
        );

        setDaysLeft(diff);
      });
  }, []);

  if (!user) return <p>Cargando dashboard...</p>;

  return (
    <div className="space-y-8">
      <h2 className="text-3xl font-bold">Bienvenido, {user.name} 👋</h2>

      {/* ESTADO DEL PLAN */}
      <div className="bg-white shadow-md rounded-xl p-6 border">
        <h3 className="text-lg font-semibold mb-2">Estado de Suscripción</h3>

        {user.subscription_status === "trial" && daysLeft! > 0 && (
          <div className="text-yellow-600 font-medium">
            🚀 Estás usando el <b>mes GRATIS</b>  
            <br />
            Te quedan <b>{daysLeft} días</b> de acceso.
            <p className="text-sm mt-2 text-gray-600">
              ⚠️ Agrega tu tarjeta para no perder tu perfil cuando termine el
              periodo gratuito.
            </p>
          </div>
        )}

        {user.subscription_status === "expired" && (
          <div className="text-red-600 font-medium">
            ❌ Tu periodo gratuito terminó.  
            Agrega un método de pago para reactivar tu tarjeta QR.
          </div>
        )}
      </div>

      {/* TARJETA DEL PERFIL */}
      <div className="bg-white shadow-md rounded-xl p-6 border">
        <h3 className="text-lg font-semibold mb-2">Tu Tarjeta QR</h3>
        <p className="text-gray-600 text-sm">
          Comparte tu perfil profesional con un solo escaneo.
        </p>

        <div className="mt-4 p-4 border rounded-lg bg-gray-50">
          <p><b>Nombre:</b> {user.name}</p>
          <p><b>Email:</b> {user.email}</p>
        </div>
      </div>
    </div>
  );
}
