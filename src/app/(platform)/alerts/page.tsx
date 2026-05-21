"use client";

import { useEffect, useState, useCallback } from "react";
import { MobileHeader } from "@/components/layout/mobile-header";
import { apiFetch } from "@/lib/api";
import { Bell, AlertTriangle, Info, ShieldAlert, Loader2, CheckCircle2 } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { es } from "date-fns/locale";

interface Alert {
  id: string;
  title: string;
  description: string | null;
  severity: "critico" | "advertencia" | "informativo";
  status: string;
  source: string;
  createdAt: string;
  faena?: { name: string; region: string } | null;
}

const SEV_CONFIG = {
  critico:     { Icon: ShieldAlert, bg: "bg-red-50",    text: "text-red-700",    border: "border-red-100",    badge: "bg-red-100 text-red-700",    label: "Crítico"     },
  advertencia: { Icon: AlertTriangle, bg: "bg-yellow-50", text: "text-yellow-700", border: "border-yellow-100", badge: "bg-yellow-100 text-yellow-700", label: "Advertencia" },
  informativo: { Icon: Info,        bg: "bg-blue-50",   text: "text-blue-700",   border: "border-blue-100",   badge: "bg-blue-100 text-blue-700",   label: "Informativo"  },
};

export default function AlertsPage() {
  const [alerts, setAlerts]   = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal]     = useState(0);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const compRes = await apiFetch("/api/companies");
      const companies = compRes.ok ? await compRes.json() : [];
      const list = Array.isArray(companies) ? companies : companies.companies ?? [];
      const companyId = list[0]?.id;
      if (!companyId) return;

      const res = await apiFetch(`/api/alerts?companyId=${companyId}&status=activa&limit=50`);
      if (!res.ok) return;
      const data = await res.json();
      setAlerts(Array.isArray(data) ? data : data.alerts ?? []);
      setTotal(data.pagination?.total ?? 0);
    } catch { /* ignore */ }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  return (
    <div className="flex flex-col min-h-full">
      <MobileHeader title="Alertas" subtitle={total > 0 ? `${total} activa${total !== 1 ? "s" : ""}` : "Sin alertas activas"} alertCount={total} />

      <div className="flex-1 px-4 py-4 max-w-lg mx-auto w-full">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3 text-gray-400">
            <Loader2 className="w-8 h-8 animate-spin" />
            <p className="text-sm">Cargando alertas...</p>
          </div>
        ) : alerts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4 text-gray-400">
            <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8 text-green-500" />
            </div>
            <p className="text-sm font-medium">Sin alertas activas</p>
            <p className="text-xs text-gray-300">Todo opera con normalidad</p>
          </div>
        ) : (
          <div className="space-y-3">
            {alerts.map((alert) => {
              const cfg = SEV_CONFIG[alert.severity] ?? SEV_CONFIG.informativo;
              const Icon = cfg.Icon;
              return (
                <div key={alert.id} className={`bg-white rounded-2xl border ${cfg.border} shadow-sm overflow-hidden`}>
                  <div className={`px-4 py-3 flex items-start gap-3 ${cfg.bg}`}>
                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5 ${alert.severity === "critico" ? "bg-red-100" : alert.severity === "advertencia" ? "bg-yellow-100" : "bg-blue-100"}`}>
                      <Icon className={`w-4 h-4 ${cfg.text}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <p className={`font-semibold text-sm ${cfg.text} leading-snug`}>{alert.title}</p>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex-shrink-0 ${cfg.badge}`}>
                          {cfg.label}
                        </span>
                      </div>
                      {alert.faena && (
                        <p className="text-xs text-gray-400 mt-1">{alert.faena.name} · {alert.faena.region}</p>
                      )}
                    </div>
                  </div>
                  {alert.description && (
                    <div className="px-4 py-3 border-t border-gray-50">
                      <p className="text-xs text-gray-600 leading-relaxed">{alert.description}</p>
                    </div>
                  )}
                  <div className="px-4 py-2 bg-gray-50 border-t border-gray-100 flex items-center justify-between">
                    <span className="text-[10px] text-gray-400">
                      {formatDistanceToNow(new Date(alert.createdAt), { addSuffix: true, locale: es })}
                    </span>
                    <span className="text-[10px] text-gray-400 uppercase">{alert.source}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
