"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      window.location.href = "/auth";
      return;
    }

    fetch("http://localhost:4000/api/auth/me", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then((data) => setUser(data))
      .catch(() => (window.location.href = "/auth"));
  }, []);

  return (
    <div className="flex min-h-screen">
      {/* SIDEBAR */}
      <aside className="w-64 bg-black text-white flex flex-col p-5">
        <h1 className="text-xl font-bold mb-8">QR Cards</h1>

        <nav className="flex flex-col gap-4 text-sm">
          <Link
            href="/dashboard"
            className={`hover:text-gray-300 ${
              pathname === "/dashboard" && "text-green-400"
            }`}
          >
            Dashboard
          </Link>

          <Link
            href="/dashboard/profile"
            className={`hover:text-gray-300 ${
              pathname === "/dashboard/profile" && "text-green-400"
            }`}
          >
            Perfil & Redes
          </Link>
        </nav>

        <div className="mt-auto text-xs text-gray-400 pt-10">
          {user && (
            <>
              <p>{user.name}</p>
              <p>{user.email}</p>
            </>
          )}
        </div>
      </aside>

      {/* CONTENIDO */}
      <main className="flex-1 p-10 bg-gray-100">{children}</main>
    </div>
  );
}
