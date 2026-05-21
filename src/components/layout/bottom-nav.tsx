"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Bell, Map, User } from "lucide-react";

const NAV = [
  { href: "/dashboard", label: "Inicio",   Icon: LayoutDashboard },
  { href: "/alerts",    label: "Alertas",  Icon: Bell },
  { href: "/map",       label: "Mapa",     Icon: Map },
  { href: "/profile",   label: "Perfil",   Icon: User },
];

export function BottomNav() {
  const path = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 z-50"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
      <div className="flex items-center justify-around h-16 max-w-lg mx-auto px-2">
        {NAV.map(({ href, label, Icon }) => {
          const active = path.startsWith(href);
          return (
            <Link key={href} href={href}
              className={`flex flex-col items-center gap-0.5 px-4 py-2 rounded-xl transition-colors ${
                active ? "text-blue-600" : "text-gray-400"
              }`}>
              <Icon className={`w-6 h-6 ${active ? "stroke-[2.5]" : "stroke-2"}`} />
              <span className={`text-[10px] font-medium ${active ? "text-blue-600" : "text-gray-400"}`}>
                {label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
