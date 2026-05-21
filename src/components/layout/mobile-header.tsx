"use client";

import { ShieldCheck, Bell } from "lucide-react";
import Link from "next/link";

interface Props {
  title: string;
  subtitle?: string;
  alertCount?: number;
}

export function MobileHeader({ title, subtitle, alertCount = 0 }: Props) {
  return (
    <header className="sticky top-0 z-40 bg-white border-b border-gray-100 px-4 safe-top"
      style={{ paddingTop: `calc(env(safe-area-inset-top) + 0.75rem)`, paddingBottom: "0.75rem" }}>
      <div className="flex items-center justify-between max-w-lg mx-auto">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
            <ShieldCheck className="text-white w-4 h-4" />
          </div>
          <div>
            <h1 className="text-base font-bold text-gray-900 leading-none">{title}</h1>
            {subtitle && <p className="text-xs text-gray-400 mt-0.5">{subtitle}</p>}
          </div>
        </div>
        <Link href="/alerts" className="relative p-2">
          <Bell className="w-6 h-6 text-gray-500" />
          {alertCount > 0 && (
            <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
              {alertCount > 9 ? "9+" : alertCount}
            </span>
          )}
        </Link>
      </div>
    </header>
  );
}
