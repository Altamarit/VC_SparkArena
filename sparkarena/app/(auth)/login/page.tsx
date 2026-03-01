"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Button, Card, Input } from "@/components/ui";

type Mode = "login" | "register";

export default function LoginPage() {
  const [mode, setMode] = useState<Mode>("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") ?? "/dashboard";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (mode === "register") {
        const res = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, password }),
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error ?? "Error al registrar");
          setLoading(false);
          return;
        }
        setMode("login");
        setError("");
      }

      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        setError("Email o contraseña incorrectos");
        setLoading(false);
        return;
      }

      router.push(callbackUrl);
      router.refresh();
    } catch {
      setError("Ha ocurrido un error. Inténtalo de nuevo.");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-bg-main flex">
      <div className="flex-1 flex flex-col lg:flex-row">
        {/* Columna izquierda - Mensaje de marca */}
        <div className="lg:w-1/2 flex flex-col justify-center p-8 lg:p-16">
          <h1 className="font-montserrat font-bold text-primary text-3xl lg:text-4xl mb-4">
            Convierte tus ideas en chispas de innovación
          </h1>
          <p className="text-text-main text-lg max-w-lg">
            Transformamos ideas en soluciones reales mediante votaciones y duelos colaborativos.
            SparkArena canaliza la inteligencia colectiva de equipos y comunidades.
          </p>
        </div>

        {/* Columna derecha - Tarjeta de acceso */}
        <div className="lg:w-1/2 flex items-center justify-center p-8">
          <Card className="w-full max-w-md">
            <div className="flex gap-2 mb-6">
              <button
                type="button"
                onClick={() => setMode("login")}
                className={`flex-1 py-2 rounded-lg font-medium transition-colors ${
                  mode === "login" ? "bg-primary text-white" : "bg-gray-100 text-text-main hover:bg-gray-200"
                }`}
              >
                Iniciar sesión
              </button>
              <button
                type="button"
                onClick={() => setMode("register")}
                className={`flex-1 py-2 rounded-lg font-medium transition-colors ${
                  mode === "register" ? "bg-primary text-white" : "bg-gray-100 text-text-main hover:bg-gray-200"
                }`}
              >
                Crear cuenta
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === "register" && (
                <Input
                  label="Nombre"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required={mode === "register"}
                  placeholder="Tu nombre"
                />
              )}
              <Input
                label="Email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="tu@email.com"
              />
              <Input
                label="Contraseña"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="••••••••"
              />

              {error && <p className="text-sm text-red-500">{error}</p>}

              {mode === "login" && (
                <Link href="#" className="block text-sm text-text-main hover:text-primary">
                  ¿Olvidaste tu contraseña?
                </Link>
              )}

              <Button type="submit" fullWidth disabled={loading}>
                {loading ? "Cargando..." : mode === "login" ? "Iniciar sesión" : "Crear cuenta"}
              </Button>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
}
