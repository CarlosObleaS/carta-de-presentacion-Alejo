"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { GoogleLogin } from "@react-oauth/google";

export default function AuthPage() {
  const router = useRouter();

  const [mode, setMode] = useState<"register" | "login">("register");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPass, setConfirmPass] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const API = "http://localhost:4000/api/auth";

  const handleRegister = async () => {
    setError("");
    setLoading(true);

    if (password !== confirmPass) {
      setLoading(false);
      return setError("Las contraseñas no coinciden");
    }

    try {
      const registerRes = await fetch(`${API}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });

      const registerData = await registerRes.json();
      if (!registerRes.ok) {
        setLoading(false);
        return setError(registerData.message);
      }

      const loginRes = await fetch(`${API}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const loginData = await loginRes.json();
      if (!loginRes.ok) {
        setLoading(false);
        return setError("Cuenta creada, pero error al iniciar sesión");
      }

      localStorage.setItem("token", loginData.token);
      router.push("/dashboard");

    } catch {
      setError("Error de conexión con el servidor");
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async () => {
    setError("");
    setLoading(true);

    try {
      const res = await fetch(`${API}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        setLoading(false);
        return setError(data.message);
      }

      localStorage.setItem("token", data.token);
      router.push("/dashboard");

    } catch {
      setError("Error de conexión");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[var(--bg-main)] flex items-center justify-center px-4">
      <div className="w-full max-w-md mx-auto px-5 text-[var(--text-primary)]">

        <div className="flex flex-col items-center mb-8">
          <div className="w-14 h-14 flex items-center justify-center rounded-full border border-[var(--border-soft)] text-sm font-semibold">
            QR
          </div>
          <h1 className="mt-4 tracking-[0.35em] text-sm">QR CARD</h1>
        </div>

        <div className="flex justify-center gap-14 text-xs mb-8 text-[var(--text-muted)]">
          <button onClick={() => setMode("register")} className={`relative pb-3 ${mode === "register" ? "text-white" : ""}`}>
            REGISTRO
            {mode === "register" && <span className="absolute left-1/2 -translate-x-1/2 bottom-0 h-[2px] w-20 bg-[var(--gold)] rounded-full" />}
          </button>

          <button onClick={() => setMode("login")} className={`relative pb-3 ${mode === "login" ? "text-white" : ""}`}>
            INICIO DE SESIÓN
            {mode === "login" && <span className="absolute left-1/2 -translate-x-1/2 bottom-0 h-[2px] w-20 bg-[var(--gold)] rounded-full" />}
          </button>
        </div>

        {error && <p className="mb-4 text-sm text-red-400 text-center">{error}</p>}

        {mode === "register" && (
          <div className="space-y-4">
            <Input placeholder="Nombre completo" onChange={(e) => setName(e.target.value)} />
            <Input type="email" placeholder="Correo electrónico" onChange={(e) => setEmail(e.target.value)} />
            <Input type="password" placeholder="Contraseña" onChange={(e) => setPassword(e.target.value)} />
            <Input type="password" placeholder="Confirmar contraseña" onChange={(e) => setConfirmPass(e.target.value)} />
            <Button onClick={handleRegister}>{loading ? "Creando cuenta..." : "Crear Cuenta"}</Button>
          </div>
        )}

        {mode === "login" && (
          <div className="space-y-4">
            <Input type="email" placeholder="Correo electrónico" onChange={(e) => setEmail(e.target.value)} />
            <Input type="password" placeholder="Contraseña" onChange={(e) => setPassword(e.target.value)} />
            <Button onClick={handleLogin}>{loading ? "Entrando..." : "Iniciar sesión"}</Button>

            <div className="text-center text-xs text-[var(--text-muted)]">
              <Link href="/auth/forgot-password" className="hover:underline">
                ¿Olvidaste tu contraseña?
              </Link>
            </div>
          </div>
        )}

        <div className="my-6 flex items-center gap-3 text-[10px] text-[var(--text-muted)]">
          <div className="h-px flex-1 bg-[var(--border-soft)]" />
          <span>O CONTINÚA CON</span>
          <div className="h-px flex-1 bg-[var(--border-soft)]" />
        </div>

        <div className="flex justify-center mt-4">
          <GoogleLogin
            onSuccess={async (credentialResponse) => {
              const res = await fetch("http://localhost:4000/api/auth/google", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ credential: credentialResponse.credential }),
              });

              const data = await res.json();
              localStorage.setItem("token", data.token);
              router.push("/dashboard");
            }}
            onError={() => setError("Google login falló")}
          />
        </div>
      </div>
    </main>
  );
}
