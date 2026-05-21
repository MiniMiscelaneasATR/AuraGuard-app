"use client";

import { useEffect, useState, useCallback } from "react";
import { MobileHeader } from "@/components/layout/mobile-header";
import { apiFetch } from "@/lib/api";
import { MapPin, Loader2, ShieldCheck, AlertTriangle, ShieldAlert } from "lucide-react";

type RiskLevel = "normal" | "moderado" | "critico";

interface FaenaPin {
  faenaId: string;
  faenaName: string;
  lat: number;
  lng: number;
  consolidatedLevel: RiskLevel;
  region: string;
}

const LEVEL_COLOR: Record<RiskLevel, { dot: string; text: string; bg: string; border: string }> = {
  normal:   { dot: "bg-green-500",  text: "text-green-700",  bg: "bg-green-50",  border: "border-green-200" },
  moderado: { dot: "bg-yellow-500", text: "text-yellow-700", bg: "bg-yellow-50", border: "border-yellow-200" },
  critico:  { dot: "bg-red-500",    text: "text-red-700",    bg: "bg-red-50",    border: "border-red-200" },
};

const LEVEL_ICON: Record<RiskLevel, React.ElementType> = {
  normal: ShieldCheck, moderado: AlertTriangle, critico: ShieldAlert,
};

export default function MapPage() {
  const [faenas, setFaenas]   = useState<FaenaPin[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const compRes = await apiFetch("/api/companies");
      const companies = compRes.ok ? await compRes.json() : [];
      const list = Array.isArray(companies) ? companies : companies.companies ?? [];
      const companyId = list[0]?.id;
      if (!companyId) return;

      const res = await apiFetch(`/api/weather/current?companyId=${companyId}`);
      if (res.ok) setFaenas(await res.json());
    } catch { /* ignore */ }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const byLevel = (level: RiskLevel) => faenas.filter(f => f.consolidatedLevel === level);

  return (
    <div className="flex flex-col min-h-full">
      <MobileHeader title="Mapa de Riesgo" subtitle={`${faenas.length} faenas`} />

      <div className="flex-1 px-4 py-4 max-w-lg mx-auto w-full space-y-4">

        {/* Legend */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Resumen de riesgo</p>
          <div className="grid grid-cols-3 gap-3">
            {(["critico", "moderado", "normal"] as RiskLevel[]).map((level) => {
              const count = byLevel(level).length;
              const colors = LEVEL_COLOR[level];
              const Icon = LEVEL_ICON[level];
              return (
                <div key={level} className={`rounded-xl p-3 text-center ${colors.bg} border ${colors.border}`}>
                  <Icon className={`w-5 h-5 mx-auto mb-1 ${colors.text}`} />
                  <p className={`text-xl font-bold ${colors.text}`}>{count}</p>
                  <p className={`text-[10px] font-medium capitalize ${colors.text}`}>{level}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Faena list grouped by risk */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3 text-gray-400">
            <Loader2 className="w-8 h-8 animate-spin" />
            <p className="text-sm">Cargando faenas...</p>
          </div>
        ) : (
          <>
            {(["critico", "moderado", "normal"] as RiskLevel[]).map((level) => {
              const group = byLevel(level);
              if (group.length === 0) return null;
              const colors = LEVEL_COLOR[level];
              return (
                <div key={level}>
                  <h2 className={`text-xs font-semibold uppercase tracking-wider mb-2 ${colors.text}`}>
                    {level === "critico" ? "Crítico" : level === "moderado" ? "Moderado" : "Normal"} ({group.length})
                  </h2>
                  <div className="space-y-2">
                    {group.map((faena) => (
                      <div key={faena.faenaId} className={`bg-white rounded-xl border ${colors.border} shadow-sm px-4 py-3 flex items-center gap-3`}>
                        <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${colors.bg}`}>
                          <MapPin className={`w-5 h-5 ${colors.text}`} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-gray-800 truncate">{faena.faenaName}</p>
                          {faena.region && <p className="text-xs text-gray-400 truncate">{faena.region}</p>}
                        </div>
                        <span className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${colors.dot}`} />
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </>
        )}

        <p className="text-center text-xs text-gray-300 pb-2">
          El mapa interactivo está disponible en la versión web de escritorio
        </p>
      </div>
    </div>
  );
}
