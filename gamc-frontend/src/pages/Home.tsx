import React, { useEffect, useState } from "react";
import { AreaChart, Area, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid } from "recharts";
import { API } from "../api/BaseUrl";
import { Wind, Activity, Wifi, Battery, ArrowUpRight, Clock } from "lucide-react";

export default function Home() {
  const [air, setAir] = useState<any>(null);
  const [noise, setNoise] = useState<any>(null);
  const [und, setUnd] = useState<any>(null);

  const [airHistory, setAirHistory] = useState<any[]>([]);
  const [noiseHistory, setNoiseHistory] = useState<any[]>([]);
  const [undHistory, setUndHistory] = useState<any[]>([]);

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([fetchAir(), fetchNoise(), fetchUnderground()]).finally(() => setLoading(false));
  }, []);

  const fetchAir = async () => {
    try {
      const res = await API.get("/api/data/air/latest");
      const arr = res.data;
      setAir(arr?.[0] ?? null);
      setAirHistory(arr ?? []);
    } catch (err) { console.error("Error air:", err); }
  };

  const fetchNoise = async () => {
    try {
      const res = await API.get("/api/data/noise/latest");
      const arr = res.data;
      setNoise(arr?.[0] ?? null);
      setNoiseHistory(arr ?? []);
    } catch (err) { console.error("Error noise:", err); }
  };

  const fetchUnderground = async () => {
    try {
      const res = await API.get("/api/data/underground/latest");
      const arr = res.data;
      setUnd(arr?.[0] ?? null);
      setUndHistory(arr ?? []);
    } catch (err) { console.error("Error underground:", err); }
  };

  // =================== COMPONENTES INTERNOS ===========================

  const StatCard = ({ label, value, subLabel, icon: Icon, colorClass }: any) => (
    <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
      <div className="flex items-center gap-3 mb-2">
        <div className={`p-2 rounded-lg ${colorClass} bg-opacity-10 text-opacity-100`}>
          <Icon size={18} />
        </div>
        <span className="text-xs font-semibold uppercase text-slate-500 tracking-wider text-[10px]">{label}</span>
      </div>
      <div className="text-2xl font-bold text-slate-800">{value}</div>
      {subLabel && <div className="text-xs text-slate-400 mt-1">{subLabel}</div>}
    </div>
  );

  const SensorMainCard = ({ title, lastUpdate, data, history, dataKey, color, icon: Icon, stats }: any) => {
    if (!data) return (
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col items-center justify-center min-h-[300px] text-slate-400 gap-3">
        <Icon size={40} className="opacity-20" />
        <p>Sin datos de {title}</p>
      </div>
    );

    return (
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-md transition-shadow">
        {/* HEADER */}
        <div className="p-6 border-b border-slate-100 flex justify-between items-start">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className={`p-1.5 rounded-md ${color.bg} ${color.text}`}>
                <Icon size={18} />
              </span>
              <h3 className="font-bold text-slate-800">{title}</h3>
            </div>
            <p className="text-xs text-slate-500 flex items-center gap-1">
              <Clock size={12} />
              Actualizado: {new Date(data.time).toLocaleString("es-ES")}
            </p>
          </div>
          <div className="flex items-center gap-1 text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
            Activo
          </div>
        </div>

        {/* CHART AREA */}
        <div className="h-48 w-full bg-slate-50/50 relative">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={history}>
              <defs>
                <linearGradient id={`grad-${dataKey}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={color.hex} stopOpacity={0.2} />
                  <stop offset="95%" stopColor={color.hex} stopOpacity={0} />
                </linearGradient>
              </defs>
              <Tooltip
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                itemStyle={{ color: '#64748b', fontSize: '12px' }}
                labelStyle={{ display: 'none' }}
              />
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <Area
                type="monotone"
                dataKey={dataKey}
                stroke={color.hex}
                strokeWidth={2}
                fill={`url(#grad-${dataKey})`}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* STATS GRID */}
        <div className="p-6 grid grid-cols-2 gap-4">
          {stats.map((s: any, idx: number) => (
            <StatCard key={idx} {...s} />
          ))}
        </div>
      </div>
    );
  };

  if (loading) return (
    <div className="min-h-[500px] flex items-center justify-center">
      <div className="animate-spin w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full"></div>
    </div>
  );

  return (
    <div className="space-y-8">

      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row justify-between items-end gap-4 border-b border-slate-200 pb-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Panel de Control General</h1>
          <p className="text-slate-500 mt-2 max-w-2xl text-sm leading-relaxed">
            Resumen ejecutivo del estado de los sensores ambientales desplegados en el municipio.
            Los datos se actualizan en tiempo real desde la red IoT.
          </p>
        </div>
        <div className="text-right hidden md:block">
          <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">ESTADO DEL SISTEMA</div>
          <div className="text-emerald-600 font-bold flex items-center justify-end gap-2">
            <Wifi size={18} />
            CONECTADO
          </div>
        </div>
      </div>

      {/* DASHBOARD GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* CALIDAD DEL AIRE */}
        <SensorMainCard
          title="Calidad del Aire"
          icon={Wind}
          data={air}
          history={airHistory}
          dataKey="co2"
          color={{ bg: "bg-blue-100", text: "text-blue-600", hex: "#2563eb" }} // Blue-600
          stats={[
            { label: "CO₂ (PPM)", value: air?.co2 ?? "--", icon: Wind, colorClass: "text-blue-600 bg-blue-100" },
            { label: "TEMPERATURA", value: air ? `${air.temperature}°C` : "--", icon: ArrowUpRight, colorClass: "text-orange-600 bg-orange-100" },
            { label: "HUMEDAD", value: air ? `${air.humidity}%` : "--", icon: Activity, colorClass: "text-cyan-600 bg-cyan-100" },
            { label: "BATERÍA", value: air ? `${air.battery}%` : "--", icon: Battery, colorClass: "text-slate-600 bg-slate-200" }
          ]}
        />

        {/* RUIDO URBANO */}
        <SensorMainCard
          title="Ruido Urbano"
          icon={Activity}
          data={noise}
          history={noiseHistory}
          dataKey="laeq"
          color={{ bg: "bg-amber-100", text: "text-amber-600", hex: "#d97706" }} // Amber-600
          stats={[
            { label: "LAeq (dB)", value: noise?.laeq ?? "--", icon: Activity, colorClass: "text-amber-600 bg-amber-100" },
            { label: "LAI Max", value: noise?.lai_max ?? "--", icon: ArrowUpRight, colorClass: "text-red-600 bg-red-100" },
            { label: "LAI (dB)", value: noise?.lai ?? "--", subLabel: "Instantáneo", icon: Activity, colorClass: "text-amber-600 bg-amber-100" },
            { label: "BATERÍA", value: noise ? `${noise.battery}%` : "--", icon: Battery, colorClass: "text-slate-600 bg-slate-200" }
          ]}
        />

        {/* SOTERRADOS */}
        <SensorMainCard
          title="Soterrados"
          icon={Wifi} // Using Wifi generic icon for underground sensor
          data={und}
          history={undHistory}
          dataKey="distance"
          color={{ bg: "bg-emerald-100", text: "text-emerald-600", hex: "#059669" }} // Emerald-600
          stats={[
            { label: "DISTANCIA", value: und ? `${und.distance} cm` : "--", icon: ArrowUpRight, colorClass: "text-emerald-600 bg-emerald-100" },
            { label: "POSICIÓN", value: und?.position ?? "--", icon: Activity, colorClass: "text-purple-600 bg-purple-100" },
            { label: "ESTADO", value: und?.status ?? "--", icon: Activity, colorClass: "text-emerald-600 bg-emerald-100" },
            { label: "BATERÍA", value: und ? `${und.battery}%` : "--", icon: Battery, colorClass: "text-slate-600 bg-slate-200" }
          ]}
        />

      </div>
    </div>
  );
}
