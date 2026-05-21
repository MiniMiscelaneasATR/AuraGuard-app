"use client";

import { useState } from "react";
import { ShieldCheck, Loader2, Eye, EyeOff } from "lucide-react";
import { signIn } from "@/lib/auth-client";

export default function LoginPage() {
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [showPwd, setShowPwd]   = useState(false);
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState("");

  const [step, setStep]   = useState<"credentials" | "totp">("credentials");
  const [code, setCode]   = useState("");

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      const result = await signIn.email({ email, password });
      if ((result as { error?: { code?: string; message?: string } }).error?.code === "TWO_FACTOR_REQUIRED") {
        setStep("totp");
      } else if ((result as { error?: { message?: string } }).error) {
        setError((result as { error: { message?: string } }).error.message ?? "Credenciales incorrectas");
      } else {
        window.location.href = "/dashboard";
      }
    } catch {
      setError("Error de conexión");
    } finally { setLoading(false); }
  }

  async function handleTotp(e: React.FormEvent) {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      const { twoFactor } = await import("@/lib/auth-client");
      const result = await (twoFactor as { verifyTotp: (opts: { code: string }) => Promise<{ error?: { message?: string } }> }).verifyTotp({ code });
      if (result.error) { setError(result.error.message ?? "Código incorrecto"); }
      else { window.location.href = "/dashboard"; }
    } catch { setError("Error al verificar"); }
    finally { setLoading(false); }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 bg-gray-50">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center mb-4 shadow-lg">
            <ShieldCheck className="text-white w-8 h-8" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">AURA Risk</h1>
          <p className="text-sm text-gray-500 mt-1">Gestión de Riesgos Ocupacionales</p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          {step === "credentials" ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Correo electrónico</label>
                <input
                  type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                  placeholder="tu@empresa.cl"
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 text-base focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Contraseña</label>
                <div className="relative">
                  <input
                    type={showPwd ? "text" : "password"} required value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 text-base focus:outline-none focus:ring-2 focus:ring-blue-500 pr-12"
                  />
                  <button type="button" onClick={() => setShowPwd(v => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 p-1">
                    {showPwd ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>
              {error && <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</p>}
              <button type="submit" disabled={loading}
                className="w-full py-3 bg-blue-600 text-white font-semibold rounded-xl flex items-center justify-center gap-2 active:scale-95 transition-transform disabled:opacity-60">
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                Iniciar sesión
              </button>
              <a href="/forgot-password" className="block text-center text-sm text-blue-600 mt-2">
                ¿Olvidaste tu contraseña?
              </a>
            </form>
          ) : (
            <form onSubmit={handleTotp} className="space-y-4">
              <p className="text-sm text-gray-600 text-center">Ingresa el código de tu app autenticadora</p>
              <input
                type="text" inputMode="numeric" pattern="[0-9]{6}" maxLength={6}
                value={code} onChange={(e) => setCode(e.target.value)} placeholder="000000"
                className="w-full px-4 py-4 rounded-xl border border-gray-200 text-center text-2xl tracking-widest font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              {error && <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</p>}
              <button type="submit" disabled={loading || code.length !== 6}
                className="w-full py-3 bg-blue-600 text-white font-semibold rounded-xl flex items-center justify-center gap-2 disabled:opacity-60">
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                Verificar
              </button>
              <button type="button" onClick={() => setStep("credentials")}
                className="w-full text-sm text-gray-500 text-center">
                ← Volver
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
