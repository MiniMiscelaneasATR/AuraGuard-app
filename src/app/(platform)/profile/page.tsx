"use client";

import { useEffect, useState } from "react";
import { MobileHeader } from "@/components/layout/mobile-header";
import { apiFetch } from "@/lib/api";
import { signOut, useSession } from "@/lib/auth-client";
import { User, LogOut, Shield, Mail, Briefcase, ChevronRight, Loader2 } from "lucide-react";

const ROLE_LABELS: Record<string, string> = {
  super_admin: "Super Admin", admin: "Administrador",
  supervisor: "Supervisor",  operador: "Operador",
};

export default function ProfilePage() {
  const { data: session } = useSession();
  const [profile, setProfile] = useState<{ name: string; email: string; cargo?: string | null } | null>(null);
  const [role, setRole]       = useState<string>("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      apiFetch("/api/profile").then(r => r.ok ? r.json() : null),
      apiFetch("/api/companies").then(async r => {
        if (!r.ok) return null;
        const companies = await r.json();
        const list = Array.isArray(companies) ? companies : companies.companies ?? [];
        if (!list[0]) return null;
        const memRes = await apiFetch(`/api/companies/${list[0].id}/members`);
        if (!memRes.ok) return null;
        const members = await memRes.json();
        return members;
      }),
    ]).then(([prof, members]) => {
      if (prof) setProfile(prof);
      if (members && session?.user?.id) {
        const me = (members as { userId: string; role: string }[]).find(m => m.userId === session.user.id);
        if (me) setRole(me.role);
      }
    }).finally(() => setLoading(false));
  }, [session?.user?.id]);

  async function handleLogout() {
    await signOut();
    window.location.href = "/login";
  }

  const displayName = profile?.name || session?.user?.name || "Usuario";
  const initials = displayName.split(" ").slice(0, 2).map((w: string) => w[0] ?? "").join("").toUpperCase();

  return (
    <div className="flex flex-col min-h-full">
      <MobileHeader title="Mi Perfil" />

      <div className="flex-1 px-4 py-4 max-w-lg mx-auto w-full space-y-4">

        {loading ? (
          <div className="flex justify-center py-16"><Loader2 className="w-8 h-8 animate-spin text-gray-300" /></div>
        ) : (
          <>
            {/* Avatar */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 flex items-center gap-4">
              <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center text-white text-xl font-bold flex-shrink-0">
                {initials}
              </div>
              <div className="min-w-0">
                <p className="text-lg font-bold text-gray-900 truncate">{displayName}</p>
                <p className="text-sm text-gray-500 truncate">{profile?.cargo || "Sin cargo"}</p>
                {role && (
                  <span className="inline-flex items-center gap-1 mt-1.5 px-2 py-0.5 bg-blue-50 text-blue-700 text-xs font-semibold rounded-full">
                    <Shield className="w-3 h-3" />
                    {ROLE_LABELS[role] ?? role}
                  </span>
                )}
              </div>
            </div>

            {/* Info */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm divide-y divide-gray-50">
              <div className="px-4 py-3.5 flex items-center gap-3">
                <Mail className="w-5 h-5 text-gray-400 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-gray-400">Correo</p>
                  <p className="text-sm font-medium text-gray-800 truncate">{profile?.email || session?.user?.email}</p>
                </div>
              </div>
              <div className="px-4 py-3.5 flex items-center gap-3">
                <User className="w-5 h-5 text-gray-400 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-gray-400">Nombre</p>
                  <p className="text-sm font-medium text-gray-800">{displayName}</p>
                </div>
              </div>
              {profile?.cargo && (
                <div className="px-4 py-3.5 flex items-center gap-3">
                  <Briefcase className="w-5 h-5 text-gray-400 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-gray-400">Cargo</p>
                    <p className="text-sm font-medium text-gray-800">{profile.cargo}</p>
                  </div>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm divide-y divide-gray-50">
              <a href={`${process.env.NEXT_PUBLIC_API_URL ?? "https://quantia-aura-app.azurewebsites.net"}/profile`}
                target="_blank" rel="noopener noreferrer"
                className="px-4 py-3.5 flex items-center gap-3 active:bg-gray-50">
                <User className="w-5 h-5 text-gray-400" />
                <span className="flex-1 text-sm font-medium text-gray-700">Editar perfil completo</span>
                <ChevronRight className="w-4 h-4 text-gray-300" />
              </a>
            </div>

            {/* Logout */}
            <button onClick={handleLogout}
              className="w-full bg-white rounded-2xl border border-red-100 shadow-sm px-4 py-3.5 flex items-center gap-3 text-red-600 active:bg-red-50">
              <LogOut className="w-5 h-5" />
              <span className="font-semibold text-sm">Cerrar sesión</span>
            </button>
          </>
        )}
      </div>
    </div>
  );
}
