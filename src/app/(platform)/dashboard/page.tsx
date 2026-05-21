"use client";

import { useEffect, useState, useCallback } from "react";
import { MobileHeader } from "@/components/layout/mobile-header";
import { apiFetch } from "@/lib/api";
import { ShieldCheck, ShieldAlert, AlertTriangle, Thermometer, Wind, Droplets, Sun, RefreshCw, Loader2 } from "lucide-react";

type RiskLevel = "normal" | "moderado" | "critico";

interface Kpi {
  variable: string;
  value: number | null;
  unit: string;
  riskPct: number;
  level: RiskLevel;
}

interface FaenaCard {
  faenaId: string;
  faenaName: string;
  consolidatedLevel: RiskLevel;
  kpis: Kpi[];
  source: string | null;
}

const LEVEL_COLOR: Record<RiskLevel, { bg: string; text: string; border: string; dot: string }> = {
  normal:   { bg: "bg-green-50",  text: "text-green-700",  border: "border-green-200", dot: "bg-green-500"  },
  moderado: { bg: "bg-yellow-50", text: "text-yellow-700", border: "border-yellow-200", dot: "bg-yellow-500" },
  critico:  { bg: "bg-red-50",    text: "text-red-700",    border: "border-red-200",   dot: "bg-red-500"   },
};

const LEVEL_LABEL: Record<RiskLevel, string> = {
  normal: "Normal", moderado: "Moderado", critico: "Crítico",
};

const VAR_ICON: Record<string, React.ElementType> = {
  temperature: Thermometer,
  wind_gust: Wind,
  precipitation_24h: Droplets,
  uv_index: Sun,
};

const VAR_LABEL: Record<string, string> = {
  temperature: "Temp.", wind_gust: "Viento", precipitation_24h: "Precip.", uv_index: "UV",
};

export default function DashboardPage() {
  const [faenas, setFaenas]         = useState<FaenaCard[]>([]);
  const [loading, setLoading]       = useState(true);
  const [alertCount, setAlertCount] = useState(0);
  const [company, setCompany]       = useState<string>("");
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async (silent = false) => {
    if (!silent) setLoading(true); else setRefreshing(true);
    try {
      const [compRes, weatherRes, alertsRes] = await Promise.all([
        apiFetch("/api/companies"),
        apiFetch("/api/weather/current"),
        apiFetch("/api/alerts?status=activa&limit=1"),
      ]);

      if (compRes.ok) {
        const companies = await compRes.json();
        const list = Array.isArray(companies) ? companies : companies.companies ?? [];
        if (list[0]) setCompany(list[0].name);

        const companyId = list[0]?.id;
        if (companyId) {
          const [wRes, aRes] = await Promise.all([
            apiFetch(`/api/weather/current?companyId=${companyId}`),
            apiFetch(`/api/alerts?companyId=${companyId}&status=activa&limit=1`),
          ]);
          if (wRes.ok) setFaenas(await wRes.json());
          if (aRes.ok) {
            const ad = await aRes.json();
            setAlertCount(ad.pagination?.total ?? 0);
          }
        }
      } else if (weatherRes.ok) {
        setFaenas(await weatherRes.json());
      }
      if (alertsRes.ok) {
        const ad = await alertsRes.json();
        setAlertCount(ad.pagination?.total ?? 0);
      }
    } catch { /* silently fail */ }
    finally { setLoading(false); setRefreshing(false); }
  }, []);

  useEffect(() => { load(); const t = setInterval(() => load(true), 5 * 60 * 1000); return () => clearInterval(t); }, [load]);

  const worstLevel: RiskLevel = faenas.some(f => f.consolidatedLevel === "critico") ? "critico"
    : faenas.some(f => f.consolidatedLevel === "moderado") ? "moderado" : "normal";

  const StatusIcon = worstLevel === "critico" ? ShieldAlert : worstLevel === "moderado" ? AlertTriangle : ShieldCheck;

  return (
    <div className="flex flex-col min-h-full">
      <MobileHeader title="AURA Risk" subtitle={company || undefined} alertCount={alertCount} />

      <div className="flex-1 px-4 py-4 space-y-4 max-w-lg mx-auto w-full">

        {/* Status card */}
        {!loading && (
          <div className={`rounded-2xl border p-4 flex items-center gap-4 ${LEVEL_COLOR[worstLevel].bg} ${LEVEL_COLOR[worstLevel].border}`}>
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${worstLevel === "critico" ? "bg-red-100 animate-pulse" : worstLevel === "moderado" ? "bg-yellow-100" : "bg-green-100"}`}>
              <StatusIcon className={`w-6 h-6 ${LEVEL_COLOR[worstLevel].text}`} />
            </div>
            <div className="flex-1">
              <p className={`font-bold text-base ${LEVEL_COLOR[worstLevel].text}`}>
                {worstLevel === "critico" ? "Acción Inmediata" : worstLevel === "moderado" ? "Atención Requerida" : "Operación Normal"}
              </p>
              <p className="text-xs text-gray-500 mt-0.5">{faenas.length} faena{faenas.length !== 1 ? "s" : ""} monitoreada{faenas.length !== 1 ? "s" : ""}</p>
            </div>
            <button onClick={() => load(true)} disabled={refreshing} className="p-2 rounded-lg text-gray-400 active:bg-gray-100">
              <RefreshCw className={`w-5 h-5 ${refreshing ? "animate-spin" : ""}`} />
            </button>
          </div>
        )}

        {/* Faena cards */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3 text-gray-400">
            <Loader2 className="w-8 h-8 animate-spin" />
            <p className="text-sm">Cargando datos...</p>
          </div>
        ) : faenas.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <ShieldCheck className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p className="text-sm">Sin faenas configuradas</p>
          </div>
        ) : (
          <div className="space-y-3">
            <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Centros de trabajo</h2>
            {faenas.map((faena) => {
              const colors = LEVEL_COLOR[faena.consolidatedLevel];
              return (
                <div key={faena.faenaId} className={`bg-white rounded-2xl border shadow-sm overflow-hidden`}>
                  {/* Header */}
                  <div className={`px-4 py-3 flex items-center gap-3 ${colors.bg} border-b ${colors.border}`}>
                    <span className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${colors.dot}`} />
                    <p className={`font-semibold text-sm flex-1 ${colors.text}`}>{faena.faenaName}</p>
                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${colors.bg} ${colors.text} border ${colors.border}`}>
                      {LEVEL_LABEL[faena.consolidatedLevel]}
                    </span>
                  </div>
                  {/* KPIs grid */}
                  <div className="grid grid-cols-2 gap-px bg-gray-100">
                    {faena.kpis.map((kpi) => {
                      const Icon = VAR_ICON[kpi.variable] ?? Thermometer;
                      const kColors = LEVEL_COLOR[kpi.level];
                      return (
                        <div key={kpi.variable} className="bg-white px-4 py-3 flex items-center gap-3">
                          <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${kColors.bg}`}>
                            <Icon className={`w-4 h-4 ${kColors.text}`} />
                          </div>
                          <div>
                            <p className="text-[10px] text-gray-400 font-medium">{VAR_LABEL[kpi.variable] ?? kpi.variable}</p>
                            <p className="text-sm font-bold text-gray-800">
                              {kpi.value !== null ? `${kpi.value.toFixed(1)} ${kpi.unit}` : "—"}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  {/* Source */}
                  {faena.source && (
                    <div className="px-4 py-2 bg-gray-50 border-t border-gray-100">
                      <p className="text-[10px] text-gray-400">Fuente: {faena.source.toUpperCase()}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
