import { useEffect, useState } from "react";
import { API } from "../api/BaseUrl";
import {
  PieChart, Pie, Cell,
  BarChart, Bar, XAxis, YAxis,
  Tooltip, Legend, CartesianGrid,
  LineChart, Line, ResponsiveContainer
} from "recharts";
import {
  Upload,
  Filter,
  RefreshCw,
  List,
  Wind,
  Activity,
  Calendar,
  CheckCircle,
  AlertCircle,
  BarChart2
} from "lucide-react";

// ======================================================
// 📌 FUNCIONES ESTADÍSTICAS AVANZADAS PARA CO₂
// ======================================================

// Media
const mean = (arr: number[]) =>
  arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0;

// Mediana
const median = (arr: number[]) => {
  if (!arr.length) return 0;
  const sorted = [...arr].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0
    ? (sorted[mid - 1] + sorted[mid]) / 2
    : sorted[mid];
};

// Varianza
const variance = (arr: number[]) =>
  arr.length > 1
    ? arr.reduce((acc, v) => acc + (v - mean(arr)) ** 2, 0) / (arr.length - 1)
    : 0;

// Desviación estándar
const stdDev = (arr: number[]) => Math.sqrt(variance(arr));

// Coeficiente de variación
const coefficientOfVariation = (arr: number[]) => (stdDev(arr) / mean(arr)) * 100;

// Percentil
const percentile = (arr: number[], p: number) => {
  if (!arr.length) return 0;
  const sorted = [...arr].sort((a, b) => a - b);
  const pos = (p / 100) * (sorted.length - 1);
  const base = Math.floor(pos);
  const rest = pos - base;
  return sorted[base + 1] !== undefined
    ? sorted[base] + rest * (sorted[base + 1] - sorted[base])
    : sorted[base];
};

// Rango intercuartílico
const iqr = (arr: number[]) => percentile(arr, 75) - percentile(arr, 25);

// Outliers (Método Tukey)
const detectOutliers = (arr: number[]) => {
  const q1 = percentile(arr, 25);
  const q3 = percentile(arr, 75);
  const r = iqr(arr);
  const lower = q1 - 1.5 * r;
  const upper = q3 + 1.5 * r;
  return arr.filter(x => x < lower || x > upper);
};

// Asimetría (Skewness)
const skewness = (arr: number[]) => {
  const n = arr.length;
  if (n < 3) return 0;
  const m = mean(arr);
  const s = stdDev(arr);
  if (s === 0) return 0;
  return (
    (n * arr.reduce((sum, x) => sum + Math.pow(x - m, 3), 0)) /
    ((n - 1) * (n - 2) * Math.pow(s, 3))
  );
};

// Histograma
const histogram = (arr: number[], bins = 15) => {
  if (!arr.length) return { labels: [], counts: [] };

  const min = Math.min(...arr);
  const max = Math.max(...arr);
  const width = (max - min) / bins;
  const counts = new Array(bins).fill(0);

  arr.forEach(v => {
    let i = Math.floor((v - min) / width);
    if (i >= bins) i = bins - 1;
    if (i < 0) i = 0;
    counts[i]++;
  });

  const labels = counts.map((_, i) => {
    const start = min + width * i;
    const end = start + width;
    return `${start.toFixed(1)} - ${end.toFixed(1)}`;
  });

  return { labels, counts, min, max, width };
};

// Análisis por hora del día
const analyzeByHour = (data: AirSample[]) => {
  const hourlyData: { [key: number]: number[] } = {};

  data.forEach(d => {
    const hour = new Date(d.time).getHours();
    if (!hourlyData[hour]) {
      hourlyData[hour] = [];
    }
    hourlyData[hour].push(d.co2);
  });

  return Object.entries(hourlyData).map(([hour, values]) => ({
    hour: parseInt(hour),
    average: mean(values),
    count: values.length,
    min: Math.min(...values),
    max: Math.max(...values)
  })).sort((a, b) => a.hour - b.hour);
};

interface AirSample {
  sensor_id: string;
  time: string;
  co2: number;
  temperature: number;
  humidity: number;
  pressure?: number;
  battery?: number;
}

interface CSVRow {
  "deviceInfo.deviceName": string;
  "time": string;
  "object.co2": string;
  "object.temperature": string;
  "object.humidity": string;
  "object.pressure": string;
  "object.battery": string;
}

export default function AirDataPage() {
  const [airData, setAirData] = useState<AirSample[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [fileInputKey, setFileInputKey] = useState(0);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [limit, setLimit] = useState(100);
  const [showAll, setShowAll] = useState(false);
  const [dateRange, setDateRange] = useState({ start: '', end: '' });


  useEffect(() => {
    fetchAirData();
  }, [showAll, limit]);

  const fetchAirData = () => {
    const endpoint = showAll ? "/api/data/air" : "/api/data/air/latest";
    const params = showAll ? { limit } : { limit };

    API.get(endpoint, { params })
      .then((res) => setAirData(res.data))
      .catch((err) => console.error("Error:", err));
  };

  // Filtrar datos por rango de fechas y sensor
  const filteredData = airData.filter(item => {
    const itemDate = new Date(item.time);
    const matchesDate = (!dateRange.start || itemDate >= new Date(dateRange.start)) &&
      (!dateRange.end || itemDate <= new Date(dateRange.end));
    (!dateRange.end || itemDate <= new Date(dateRange.end));
    return matchesDate;
  });

  const toFloat = (value: string): number | null => {
    if (!value || value.trim() === "") return null;
    try {
      return parseFloat(value);
    } catch {
      return null;
    }
  };

  const processCSV = async (file: File) => {
    setLoading(true);
    setUploadProgress(0);
    setMessage("📄 Procesando archivo CSV...");

    const requiredColumns = [
      "deviceInfo.deviceName",
      "time",
      "object.co2",
      "object.temperature",
      "object.humidity",
      "object.pressure",
      "object.battery"
    ];

    try {
      const text = await file.text();
      const lines = text.split('\n');
      const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));

      // Validar columnas
      const missingColumns = requiredColumns.filter(col => !headers.includes(col));
      if (missingColumns.length > 0) {
        setMessage(`❌ ERROR: Faltan columnas: ${missingColumns.join(', ')}`);
        setLoading(false);
        return;
      }

      // Parsear CSV
      const rows: CSVRow[] = [];
      for (let i = 1; i < lines.length; i++) {
        if (!lines[i].trim()) continue;

        const values = lines[i].split(',').map(v => v.trim().replace(/"/g, ''));
        const row: any = {};
        headers.forEach((header, index) => {
          row[header] = values[index] || '';
        });
        rows.push(row);
      }

      setMessage(`✅ CSV válido. ${rows.length} filas encontradas. Insertando...`);

      let totalOk = 0;
      let totalErr = 0;

      // Procesar cada fila
      for (let i = 0; i < Math.min(rows.length, limit); i++) {
        const row = rows[i];

        const payload = {
          sensor_id: row["deviceInfo.deviceName"],
          time: row["time"],
          co2: toFloat(row["object.co2"]),
          temperature: toFloat(row["object.temperature"]),
          humidity: toFloat(row["object.humidity"]),
          pressure: toFloat(row["object.pressure"]),
          battery: toFloat(row["object.battery"]),
        };

        // Validar campos críticos - más flexible ahora
        const criticalFields = ["sensor_id", "time"];
        const missingCriticalFields = criticalFields.filter(field => !payload[field as keyof typeof payload]);

        if (missingCriticalFields.length > 0) {
          console.log(`Fila ${i + 1} incompleta → saltada. Campos críticos vacíos: ${missingCriticalFields}`);
          totalErr++;
          continue;
        }

        try {
          const response = await API.post("/api/data/air", payload);
          if (response.status === 200) {
            totalOk++;
          } else {
            totalErr++;
            console.log(`Error en fila ${i + 1}:`, response.data);
          }
        } catch (error: any) {
          totalErr++;
          console.error(`Error en fila ${i + 1}:`, error.response?.data || error.message);
        }

        // Actualizar progreso
        const progress = Math.round(((i + 1) / Math.min(rows.length, limit)) * 100);
        setUploadProgress(progress);
        setMessage(`📊 Procesando... ${i + 1}/${Math.min(rows.length, limit)} filas`);
      }

      setMessage(`✅ ETL completado: ${totalOk} insertados, ${totalErr} errores`);

      // Recargar datos después de 2 segundos
      setTimeout(() => {
        fetchAirData();
        setUploadProgress(0);
      }, 2000);

    } catch (error) {
      setMessage(`❌ Error procesando CSV: ${error}`);
    } finally {
      setLoading(false);
    }
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.name.toLowerCase().endsWith('.csv')) {
      setMessage("❌ Por favor selecciona un archivo CSV");
      return;
    }

    processCSV(file);

    // Resetear input para permitir seleccionar el mismo archivo otra vez
    setFileInputKey(prev => prev + 1);
  };

  const triggerFileInput = () => {
    const fileInput = document.getElementById('csv-file') as HTMLInputElement;
    fileInput?.click();
  };

  const toggleShowAll = () => {
    setShowAll(!showAll);
  };

  // === AGRUPACIÓN DE DATOS PARA LOS GRÁFICOS ===

  // Contar registros por sensor
  const sensorCount = filteredData.reduce((acc: any, d) => {
    acc[d.sensor_id] = (acc[d.sensor_id] || 0) + 1;
    return acc;
  }, {});

  // Convertir a array para el pie chart
  const pieData = Object.entries(sensorCount).map(([sensor, count]) => ({
    name: sensor,
    value: count,
  }));

  // ===============================
  // 📌 ESTADÍSTICAS AVANZADAS CO₂
  // ===============================

  const co2Values = filteredData
    .map(d => d.co2)
    .filter(v => typeof v === "number" && !isNaN(v));

  const stats = {
    count: co2Values.length,
    mean: mean(co2Values),
    median: median(co2Values),
    std: stdDev(co2Values),
    cv: coefficientOfVariation(co2Values),
    skewness: skewness(co2Values),
    outlierCount: detectOutliers(co2Values).length,
    histogram: histogram(co2Values, 12),
    hourly: analyzeByHour(filteredData)
  };

  // Datos para gráficos avanzados
  const histogramChartData = stats.histogram.labels.map((label, i) => ({
    range: label,
    frequency: stats.histogram.counts[i]
  }));

  // ===============================
  // 📌 PREPARACIÓN DATOS UNIFICADOS
  // ===============================

  // 1. Obtener lista única de sensores para las líneas y leyendas
  const uniqueSensors = Array.from(new Set(filteredData.map(d => d.sensor_id)));

  // 2. Unificar datos por timestamp para que el Eje X sea consistente
  const unifiedDataMap = new Map();

  filteredData.forEach(d => {
    const timeKey = new Date(d.time).getTime();
    if (!unifiedDataMap.has(timeKey)) {
      unifiedDataMap.set(timeKey, {
        timestamp: timeKey,
        formattedTime: new Date(d.time).toLocaleString('es-ES', {
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit'
        }),
      });
    }
    // Asignar valor del sensor correspondiente
    unifiedDataMap.get(timeKey)[d.sensor_id] = d.co2;
  });

  // 3. Convertir a array y ordenar cronológicamente
  const unifiedChartData = Array.from(unifiedDataMap.values()).sort((a: any, b: any) => a.timestamp - b.timestamp);

  // Colores para el pie chart
  const COLORS = ["#0088FE", "#FF8042", "#00C49F", "#FFBB28", "#AA66CC", "#33B5E5"];

  return (
    <div className="space-y-8 animate-fadeIn">

      {/* HEADER PAGE */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-200 pb-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-3">
            <Wind className="text-blue-600" size={32} />
            Analítica de Calidad del Aire (CO₂)
          </h1>
          <p className="text-slate-500 mt-2 text-sm">
            Análisis estadístico detallado, detección de anomalías y visualización de tendencias.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={fetchAirData}
            className="bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-all shadow-sm"
          >
            <RefreshCw size={16} /> Actualizar
          </button>
        </div>
      </div>

      {/* CONTROLS SECTION */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center gap-2">
          <Filter size={18} className="text-slate-500" />
          <h2 className="font-semibold text-slate-700 text-sm uppercase tracking-wide">Panel de Control de Datos</h2>
        </div>

        <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">

          {/* CSV Upload */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-500 uppercase">Cargar Dataset (CSV)</label>
            <button
              onClick={triggerFileInput}
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition-all shadow-sm active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {loading ? <RefreshCw size={18} className="animate-spin" /> : <Upload size={18} />}
              {loading ? "Procesando..." : "Subir Archivo CSV"}
            </button>
            <input
              key={fileInputKey}
              id="csv-file"
              type="file"
              accept=".csv"
              onChange={handleFileSelect}
              className="hidden"
            />
          </div>

          {/* Limit Selector */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-500 uppercase">Límite de Registros</label>
            <div className="flex bg-slate-100 rounded-lg p-1">
              {[50, 100, 200, 500].map(val => (
                <button
                  key={val}
                  onClick={() => setLimit(val)}
                  className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-all ${limit === val ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                >
                  {val}
                </button>
              ))}
            </div>
          </div>

          {/* Date Range Start */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-500 uppercase">Desde</label>
            <div className="relative">
              <Calendar className="absolute left-3 top-2.5 text-slate-400" size={16} />
              <input
                type="datetime-local"
                value={dateRange.start}
                onChange={(e) => setDateRange(prev => ({ ...prev, start: e.target.value }))}
                className="w-full pl-10 pr-3 py-2 bg-white border border-slate-300 rounded-lg text-xs text-slate-700 focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
          </div>

          {/* Mode Toggle */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-500 uppercase">Modo de Visualización</label>
            <button
              onClick={toggleShowAll}
              className={`w-full py-2.5 px-4 rounded-lg text-xs font-bold uppercase tracking-wide border transition-all flex items-center justify-center gap-2
                        ${showAll
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                  : 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100'
                }`}
            >
              {showAll ? <List size={16} /> : <Activity size={16} />}
              {showAll ? 'Histórico Completo' : 'Tiempo Real (Últimos)'}
            </button>
          </div>
        </div>

        {/* PROGRESO & MENSAJES */}
        {(uploadProgress > 0 || message) && (
          <div className="px-6 pb-6 animate-fadeIn">
            {uploadProgress > 0 && (
              <div className="w-full bg-slate-100 rounded-full h-2 mb-3 overflow-hidden">
                <div className="bg-blue-600 h-2 rounded-full transition-all duration-300" style={{ width: `${uploadProgress}%` }}></div>
              </div>
            )}
            {message && (
              <div className={`p-3 rounded-lg text-sm flex items-center gap-3 border ${message.includes("✅") ? "bg-emerald-50 text-emerald-700 border-emerald-200" :
                message.includes("❌") ? "bg-red-50 text-red-700 border-red-200" :
                  "bg-blue-50 text-blue-700 border-blue-200"
                }`}>
                {message.includes("✅") ? <CheckCircle size={18} /> : message.includes("❌") ? <AlertCircle size={18} /> : <Activity size={18} />}
                {message}
              </div>
            )}
          </div>
        )}
      </div>

      {/* KPI STATS GRID */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
        {[
          { label: "Muestras", value: stats.count, color: "blue" },
          { label: "CO₂ Promedio", value: `${stats.mean.toFixed(1)} ppm`, color: "emerald" },
          { label: "Mediana", value: stats.median.toFixed(1), color: "slate" },
          { label: "Desv. Estándar", value: stats.std.toFixed(1), color: "slate" },
          { label: "Coef. Variación", value: `${stats.cv.toFixed(1)}%`, color: "amber" },
          { label: "Outliers", value: stats.outlierCount, color: "red", highlight: true },
        ].map((stat, idx) => (
          <div key={idx} className={`bg-white p-4 rounded-xl border border-slate-200 shadow-sm ${stat.highlight ? 'border-red-200 bg-red-50/50' : ''}`}>
            <p className={`text-[10px] font-bold uppercase tracking-wider mb-1 text-${stat.color}-600`}>{stat.label}</p>
            <p className={`text-2xl font-bold text-slate-800`}>{stat.value}</p>
          </div>
        ))}
      </div>

      {/* MAIN CHARTS GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* PIE CHART */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <h3 className="font-bold text-slate-800 mb-6 flex items-center gap-2">
            <BarChart2 size={18} className="text-blue-500" /> Distribución por Sensor
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                >
                  {pieData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="none" />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '8px' }} />
                <Legend verticalAlign="bottom" height={36} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* HISTOGRAMA */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <h3 className="font-bold text-slate-800 mb-6 flex items-center gap-2">
            <BarChart2 size={18} className="text-purple-500" /> Frecuencia de Niveles CO₂
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={histogramChartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="range" tick={{ fontSize: 10 }} height={50} angle={-15} textAnchor="end" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip contentStyle={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '8px' }} cursor={{ fill: '#f1f5f9' }} />
                <Bar dataKey="frequency" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="text-xs text-slate-500 mt-2 text-center italic">
            {Math.abs(stats.skewness) < 0.5 ? "Distribución normal" : stats.skewness > 0 ? "Sesgo positivo (Cola derecha)" : "Sesgo negativo (Cola izquierda)"}
          </p>
        </div>

      </div>

      {/* LINE CHART TIMELINE */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
        <h3 className="font-bold text-slate-800 mb-6 flex items-center gap-2">
          <Activity size={18} className="text-emerald-500" /> Línea de Tiempo (Evolución CO₂)
        </h3>
        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={unifiedChartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis
                dataKey="formattedTime"
                stroke="#94a3b8"
                fontSize={11}
                tickFormatter={(v) => v ? v.split(',')[0] : ''}
                minTickGap={30}
              />
              <YAxis stroke="#94a3b8" fontSize={11} label={{ value: 'Nivel (ppm)', angle: -90, position: 'insideLeft', fill: '#94a3b8' }} />
              <Tooltip
                labelFormatter={(label) => label}
                contentStyle={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '8px' }}
              />
              <Legend />
              {uniqueSensors.map((sensor, index) => (
                <Line
                  key={sensor}
                  type="monotone"
                  dataKey={sensor}
                  name={sensor}
                  stroke={COLORS[index % COLORS.length]}
                  strokeWidth={2}
                  dot={{ r: 3, strokeWidth: 1 }}
                  activeDot={{ r: 5 }}
                  connectNulls={true}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* DATA TABLE */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
          <h3 className="font-bold text-slate-700 hover:text-blue-600 transition-colors cursor-pointer">Registros Detallados</h3>
          <span className="text-xs font-semibold px-3 py-1 bg-blue-100 text-blue-700 rounded-full">{filteredData.length} Items</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider text-xs">
                <th className="px-6 py-4 font-semibold">Sensor ID</th>
                <th className="px-6 py-4 font-semibold">Fecha / Hora</th>
                <th className="px-6 py-4 font-semibold">CO₂ (ppm)</th>
                <th className="px-6 py-4 font-semibold">Temp. (°C)</th>
                <th className="px-6 py-4 font-semibold">Humedad (%)</th>
                <th className="px-6 py-4 font-semibold">Batería</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredData.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                    Sin datos disponibles. Cargue un CSV o ajuste los filtros.
                  </td>
                </tr>
              ) : (
                filteredData.map((d, i) => (
                  <tr key={i} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-6 py-3 font-medium text-slate-900">{d.sensor_id}</td>
                    <td className="px-6 py-3 text-slate-500 text-xs">
                      {new Date(d.time).toLocaleString('es-ES', { dateStyle: 'medium', timeStyle: 'medium' })}
                    </td>
                    <td className="px-6 py-3">
                      <span className={`font-semibold ${d.co2 > 1000 ? 'text-amber-600' : 'text-emerald-600'}`}>{d.co2?.toFixed(1)}</span>
                    </td>
                    <td className="px-6 py-3 text-slate-600">{d.temperature?.toFixed(1) || '-'}</td>
                    <td className="px-6 py-3 text-slate-600">{d.humidity?.toFixed(1) || '-'}</td>
                    <td className="px-6 py-3 text-slate-500">
                      <div className="flex items-center gap-2">
                        <div className="w-16 bg-slate-200 rounded-full h-1.5 overflow-hidden">
                          <div className={`h-full rounded-full ${(d.battery ?? 0) < 20 ? 'bg-red-500' : 'bg-green-500'}`} style={{ width: `${d.battery ?? 0}%` }}></div>
                        </div>
                        <span className="text-[10px]">{d.battery ?? 0}%</span>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
