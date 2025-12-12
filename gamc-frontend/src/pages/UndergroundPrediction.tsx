import { useState } from "react";
import { API } from "../api/BaseUrl";
import {
  LineChart, Line, XAxis, YAxis, Tooltip,
  CartesianGrid, ResponsiveContainer, AreaChart, Area
} from "recharts";
import {
  TrendingUp,
  Activity,
  Calendar,
  AlertTriangle,
  CheckCircle,
  Info,
  PlayCircle,
  BarChart2,
  Table as TableIcon
} from "lucide-react";

export default function UndergroundPrediction() {

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [metrics, setMetrics] = useState<any>(null);
  const [trend, setTrend] = useState<any>(null);

  const [pred7, setPred7] = useState<any[]>([]);
  const [pred30, setPred30] = useState<any[]>([]);
  const [pred50, setPred50] = useState<any[]>([]);
  const [weekly, setWeekly] = useState<any[]>([]);

  const runPrediction = async () => {
    setLoading(true);
    setError("");

    try {
      const res = await API.get("/api/underground/predict");

      setMetrics(res.data.metrics);
      setTrend(res.data.trend);

      setPred7(res.data.pred7.map((p: any) => ({
        date: p.date,
        value: Number(p.value)
      })));

      setPred30(res.data.pred30.map((p: any) => ({
        date: p.date,
        value: Number(p.value)
      })));

      setPred50(res.data.pred50.map((p: any) => ({
        date: p.date,
        value: Number(p.value)
      })));

      setWeekly(
        res.data.weekly.map((w: any) => ({
          week: w.week,
          value: Number(w.value)
        }))
      );

    } catch (err) {
      console.error(err);
      setError("❌ Error ejecutando la predicción. Asegúrate de cargar datos soterrados.");
    }

    setLoading(false);
  };

  return (
    <div className="space-y-8 animate-fadeIn">

      {/* HEADER PAGE */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-200 pb-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-3">
            <TrendingUp className="text-violet-600" size={32} />
            Predicción Soterrada (AI Model)
          </h1>
          <p className="text-slate-500 mt-2 text-sm">
            Modelos predictivos de comportamiento del terreno para los próximos 50 días.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={runPrediction}
            disabled={loading}
            className="bg-violet-600 hover:bg-violet-700 text-white px-6 py-2.5 rounded-lg text-sm font-medium flex items-center gap-2 transition-all shadow-sm active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {loading ? <Activity size={18} className="animate-spin" /> : <PlayCircle size={18} />}
            {loading ? "Ejecutando Modelo..." : "Ejecutar Predicción"}
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-50 text-red-700 rounded-lg flex items-center gap-3 border border-red-200 shadow-sm animate-pulse">
          <AlertTriangle size={20} />
          {error}
        </div>
      )}

      {/* ---------------- MÉTRICAS ---------------- */}
      {metrics && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm col-span-1 lg:col-span-2">
            <h2 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
              <BarChart2 className="text-violet-500" size={20} /> Métricas de Precisión del Modelo
            </h2>
            <div className="grid grid-cols-3 gap-4">
              <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wide">MAE (Error Absoluto)</p>
                <p className="text-2xl font-bold text-slate-800">{metrics.MAE.toFixed(4)} <span className="text-xs font-normal text-slate-500">cm</span></p>
              </div>
              <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wide">RMSE (Error Cuadrático)</p>
                <p className="text-2xl font-bold text-slate-800">{metrics.RMSE.toFixed(4)} <span className="text-xs font-normal text-slate-500">cm</span></p>
              </div>
              <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wide">R² (Coeficiente)</p>
                <p className={`text-2xl font-bold ${metrics.R2 >= 0.8 ? 'text-emerald-600' : metrics.R2 >= 0.5 ? 'text-amber-600' : 'text-red-600'}`}>
                  {metrics.R2.toFixed(4)}
                </p>
              </div>
            </div>

            <div className="mt-4 flex items-start gap-3 p-3 bg-blue-50 text-blue-800 rounded-lg text-sm border border-blue-100">
              <Info size={18} className="mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-semibold mb-1">Interpretación del Modelo:</p>
                {metrics.R2 < 0.5 ? (
                  "⚠️ Variaciones fuertes detectadas. La predicción sirve para estimar TENDENCIAS generales, no valores exactos."
                ) : metrics.R2 < 0.8 ? (
                  "✔️ Modelo razonable: útil para monitoreo operativo y planificación a corto plazo."
                ) : (
                  "🌟 Modelo de alta precisión: Predicción altamente confiable para toma de decisiones críticas."
                )}
              </div>
            </div>
          </div>

          {/* ---------------- TENDENCIA ---------------- */}
          {trend && (
            <div className="bg-gradient-to-br from-amber-50 to-orange-50 p-6 rounded-xl border border-amber-200 shadow-sm relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-10">
                <Activity size={100} className="text-amber-900" />
              </div>
              <h2 className="font-bold text-amber-900 mb-4 flex items-center gap-2 relative z-10">
                <TrendingUp size={20} /> Análisis de Tendencia
              </h2>

              <div className="space-y-4 relative z-10">
                <div>
                  <p className="text-xs font-bold text-amber-700 uppercase">Pico Máximo Estimado</p>
                  <p className="text-2xl font-bold text-amber-900">{trend.max_value.toFixed(2)} cm</p>
                  <p className="text-xs text-amber-800">{trend.max_date}</p>
                </div>
                <div>
                  <p className="text-xs font-bold text-amber-700 uppercase">Mínimo Estimado</p>
                  <p className="text-2xl font-bold text-amber-900">{trend.min_value.toFixed(2)} cm</p>
                  <p className="text-xs text-amber-800">{trend.min_date}</p>
                </div>
                <div className="pt-2 border-t border-amber-200/60">
                  <p className="text-sm font-medium text-amber-900 italic">"{trend.risk}"</p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ---------------- 7 DÍAS ---------------- */}
      {pred7.length > 0 && (
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-slate-800 flex items-center gap-2">
              <Calendar className="text-blue-500" size={20} /> Predicción Próximos 7 Días
            </h3>
            <span className="text-xs font-semibold px-2 py-1 bg-blue-100 text-blue-700 rounded">Corto Plazo</span>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={pred7}>
                <defs>
                  <linearGradient id="colorValue7" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} tickMargin={10} />
                <YAxis stroke="#94a3b8" fontSize={11} label={{ value: 'cm', angle: -90, position: 'insideLeft', fill: '#94a3b8' }} />
                <Tooltip contentStyle={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '8px' }} formatter={(v: number) => `${v.toFixed(2)} cm`} />
                <Area type="monotone" dataKey="value" stroke="#3b82f6" fillOpacity={1} fill="url(#colorValue7)" strokeWidth={3} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* ---------------- 30 DÍAS ---------------- */}
      {pred30.length > 0 && (
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-slate-800 flex items-center gap-2">
              <Calendar className="text-orange-500" size={20} /> Predicción Próximos 30 Días
            </h3>
            <span className="text-xs font-semibold px-2 py-1 bg-orange-100 text-orange-700 rounded">Mediano Plazo</span>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={pred30}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="date" interval={4} stroke="#94a3b8" fontSize={11} tickMargin={10} />
                <YAxis domain={['auto', 'auto']} stroke="#94a3b8" fontSize={11} label={{ value: 'cm', angle: -90, position: 'insideLeft', fill: '#94a3b8' }} />
                <Tooltip contentStyle={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '8px' }} formatter={(v: number) => `${v.toFixed(2)} cm`} />
                <Line type="monotone" dataKey="value" stroke="#f97316" strokeWidth={2} dot={{ r: 0 }} activeDot={{ r: 5 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* ---------------- 50 DÍAS ---------------- */}
      {pred50.length > 0 && (
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-slate-800 flex items-center gap-2">
              <Calendar className="text-violet-500" size={20} /> Predicción Próximos 50 Días
            </h3>
            <span className="text-xs font-semibold px-2 py-1 bg-violet-100 text-violet-700 rounded">Largo Plazo</span>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={pred50}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="date" interval={8} stroke="#94a3b8" fontSize={11} tickMargin={10} />
                <YAxis domain={['auto', 'auto']} stroke="#94a3b8" fontSize={11} label={{ value: 'cm', angle: -90, position: 'insideLeft', fill: '#94a3b8' }} />
                <Tooltip contentStyle={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '8px' }} formatter={(v: number) => `${v.toFixed(2)} cm`} />
                <Line type="monotone" dataKey="value" stroke="#8b5cf6" strokeWidth={2} dot={{ r: 0 }} activeDot={{ r: 5 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* ---------------- SEMANAS ---------------- */}
      {weekly.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
            <h3 className="font-bold text-slate-700 flex items-center gap-2">
              <TableIcon size={18} className="text-slate-500" /> Resumen Semanal (50 Días)
            </h3>
          </div>

          <div className="p-6">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6 text-sm text-blue-800 flex gap-3">
              <Info size={20} className="flex-shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-bold">Análisis Táctico:</p>
                <p>• Permite identificar semanas críticas con riesgo de hundimiento.</p>
                <p>• Fundamental para programación de mantenimiento preventivo.</p>
              </div>
            </div>

            <div className="overflow-x-auto rounded-lg border border-slate-200">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider text-xs">
                  <tr>
                    <th className="px-6 py-3 font-semibold border-b border-slate-200">Semana</th>
                    <th className="px-6 py-3 font-semibold border-b border-slate-200">Promedio Estimado</th>
                    <th className="px-6 py-3 font-semibold border-b border-slate-200">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {weekly.map((w, index) => (
                    <tr key={index} className="hover:bg-slate-50">
                      <td className="px-6 py-3 font-medium text-slate-900">{w.week}</td>
                      <td className="px-6 py-3 text-slate-600 font-mono">{Number(w.value).toFixed(2)} cm</td>
                      <td className="px-6 py-3">
                        {Math.abs(Number(w.value)) > 5 ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-semibold bg-red-100 text-red-700">
                            <AlertTriangle size={12} /> Crítico
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-semibold bg-emerald-100 text-emerald-700">
                            <CheckCircle size={12} /> Estable
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
