"use client";

import Link from "next/link";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { useState } from "react";

export default function ForgotPasswordPage() {
  const [sent, setSent] = useState(false);

  return (
    <main className="min-h-screen bg-[var(--bg-main)] flex items-center justify-center px-4">
      <div className="w-full max-w-md text-[var(--text-primary)]">
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-14 h-14 flex items-center justify-center rounded-full border border-[var(--border-soft)] text-sm font-semibold">
            QR
          </div>
          <h1 className="mt-4 tracking-[0.35em] text-sm">QR CARD</h1>
        </div>

        {/* Card */}
        <div className="rounded-xl border border-[var(--border-soft)] p-6">
          {!sent ? (
            <>
              <h2 className="mb-2 text-sm font-semibold">
                Recuperar contraseña
              </h2>
              <p className="mb-6 text-xs text-[var(--text-muted)]">
                Ingresa tu correo electrónico y te enviaremos un enlace para
                restablecer tu contraseña.
              </p>

              <div className="space-y-4">
                <Input type="email" placeholder="Correo electrónico" />
                <Button onClick={() => setSent(true)}>
                  Enviar enlace
                </Button>
              </div>
            </>
          ) : (
            <div className="text-center space-y-3">
              <p className="text-sm">
                 Revisa tu correo electrónico
              </p>
              <p className="text-xs text-[var(--text-muted)]">
                Si existe una cuenta asociada, recibirás un enlace para
                restablecer tu contraseña.
              </p>
            </div>
          )}
        </div>

        {/* Back */}
        <div className="mt-6 text-center text-xs text-[var(--text-muted)]">
          <Link href="/auth" className="hover:underline">
            Volver a iniciar sesión
          </Link>
        </div>
      </div>
    </main>
  );
}
