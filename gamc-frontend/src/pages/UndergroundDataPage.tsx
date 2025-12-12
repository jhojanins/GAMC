import { useEffect, useState } from "react";
import { API } from "../api/BaseUrl";
import {
  PieChart, Pie, BarChart, Bar,
  XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, Cell,
  LineChart, Line,
  ResponsiveContainer
} from "recharts";
import {
  Upload,
  Filter,
  RefreshCw,
  List,
  Activity,
  Calendar,
  CheckCircle,
  AlertCircle,
  BarChart2,
  Layers
} from "lucide-react";

// ======================================================
// 📌 FUNCIONES ESTADÍSTICAS AVANZADAS PARA SOTERRADOS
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

// Moda
const mode = (arr: number[]) => {
  const frequency: any = {};
  let maxFreq = 0;
  let modes: number[] = [];

  arr.forEach(value => {
    frequency[value] = (frequency[value] || 0) + 1;
    if (frequency[value] > maxFreq) {
      maxFreq = frequency[value];
      modes = [value];
    } else if (frequency[value] === maxFreq) {
      modes.push(value);
    }
  });

  return modes.length === arr.length ? [] : modes;
};

// Varianza
const variance = (arr: number[]) =>
  arr.length > 1
    ? arr.reduce((acc, v) => acc + (v - mean(arr)) ** 2, 0) / (arr.length - 1)
    : 0;

// Desviación estándar
const stdDev = (arr: number[]) => Math.sqrt(variance(arr));

// Error estándar
const stdError = (arr: number[]) => stdDev(arr) / Math.sqrt(arr.length);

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

// Curtosis
const kurtosis = (arr: number[]) => {
  const n = arr.length;
  if (n < 4) return 0;
  const m = mean(arr);
  const s = stdDev(arr);
  if (s === 0) return 0;
  const sum4 = arr.reduce((sum, x) => sum + Math.pow(x - m, 4), 0);
  return (
    (n * (n + 1) * sum4) /
    ((n - 1) * (n - 2) * (n - 3) * Math.pow(s, 4)) -
    (3 * (n - 1) ** 2) / ((n - 2) * (n - 3))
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
    return `${start.toFixed(2)} - ${end.toFixed(2)}`;
  });

  return { labels, counts, min, max, width };
};

// Q-Q plot
const qqPlot = (arr: number[]) => {
  if (!arr.length) return { theo: [], samp: [] };

  const sorted = [...arr].sort((a, b) => a - b);
  const n = sorted.length;
  const theo = [];
  const samp = [];

  for (let i = 0; i < n; i++) {
    const p = (i + 0.5) / n;
    const z = Math.sqrt(2) * erfinv(2 * p - 1);
    theo.push(z);
    samp.push(sorted[i]);
  }
  return { theo, samp };
};

// Función inversa del error
function erfinv(x: number) {
  if (x <= -1 || x >= 1) return NaN;
  const a = 0.147;
  const ln = Math.log(1 - x ** 2);
  const s1 = 2 / (Math.PI * a) + ln / 2;
  const s2 = ln / a;
  return Math.sign(x) * Math.sqrt(Math.sqrt(s1 ** 2 - s2) - s1);
}

// Control Chart I-MR
const controlIMR = (arr: number[]) => {
  if (arr.length < 2) return null;

  const MR = arr.slice(1).map((v, i) => Math.abs(v - arr[i]));
  const mrBar = mean(MR);
  const cl = mean(arr);

  return {
    values: arr,
    mr: MR,
    cl,
    ucl: cl + 2.66 * mrBar,
    lcl: cl - 2.66 * mrBar,
    mrUcl: 3.267 * mrBar,
    mrCl: mrBar
  };
};

// Análisis de tendencia temporal
const temporalAnalysis = (arr: number[], _timestamps: string[]) => {
  if (arr.length < 2) return null;

  const n = arr.length;
  const x = Array.from({ length: n }, (_, i) => i);
  const y = arr;

  const sumX = x.reduce((a, b) => a + b, 0);
  const sumY = y.reduce((a, b) => a + b, 0);
  const sumXY = x.reduce((a, _, i) => a + x[i] * y[i], 0);
  const sumX2 = x.reduce((a, b) => a + b * b, 0);

  const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
  const intercept = (sumY - slope * sumX) / n;

  return {
    slope,
    intercept,
    trend: x.map(xi => slope * xi + intercept),
    correlation: slope > 0 ? 'Positiva' : slope < 0 ? 'Negativa' : 'Estable'
  };
};

// Análisis por posición
const analyzeByPosition = (data: UndergroundSample[]) => {
  const positionData: { [key: string]: number[] } = {};

  data.forEach(d => {
    const position = d.position || 'No especificada';
    if (!positionData[position]) {
      positionData[position] = [];
    }
    positionData[position].push(d.distance);
  });

  return Object.entries(positionData).map(([position, values]) => ({
    position,
    average: mean(values),
    count: values.length,
    min: Math.min(...values),
    max: Math.max(...values)
  })).sort((a, b) => b.count - a.count);
};

interface UndergroundSample {
  sensor_id: string;
  time: string;
  distance: number;
  position?: string;
  battery?: number;
}

interface CSVRow {
  "deviceInfo.deviceName": string;
  "time": string;
  "object.distance": string;
  "object.position": string;
  "object.battery": string;
}

export default function UndergroundDataPage() {
  const [undData, setUndData] = useState<UndergroundSample[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [fileInputKey, setFileInputKey] = useState(0);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [limit, setLimit] = useState(100);
  const [showAll, setShowAll] = useState(false);
  const [dateRange, setDateRange] = useState({ start: '', end: '' });

  useEffect(() => {
    fetchUndergroundData();
  }, [showAll, limit]);

  const fetchUndergroundData = () => {
    const endpoint = showAll ? "/api/data/underground" : "/api/data/underground/latest";
    const params = showAll ? { limit } : { limit };

    API.get(endpoint, { params })
      .then((res) => setUndData(res.data))
      .catch((err) => console.error("ERROR UND:", err));
  };

  // Filtrar datos por rango de fechas y sensor
  const filteredData = undData.filter(item => {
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
    setMessage("📄 Procesando archivo CSV de soterrados...");

    const requiredColumns = [
      "deviceInfo.deviceName",
      "time",
      "object.distance",
      "object.position",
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
          distance: toFloat(row["object.distance"]),
          position: row["object.position"] || undefined,
          battery: toFloat(row["object.battery"]),
        };

        // Validar campos críticos
        const criticalFields = ["sensor_id", "time", "distance"];
        const missingCriticalFields = criticalFields.filter(field => !payload[field as keyof typeof payload]);

        if (missingCriticalFields.length > 0) {
          console.log(`Fila ${i + 1} incompleta → saltada. Campos críticos vacíos: ${missingCriticalFields}`);
          totalErr++;
          continue;
        }

        try {
          const response = await API.post("/api/data/underground", payload);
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
        fetchUndergroundData();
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
    const fileInput = document.getElementById('csv-file-underground') as HTMLInputElement;
    fileInput?.click();
  };

  const toggleShowAll = () => {
    setShowAll(!showAll);
  };

  // === GRÁFICOS PARA SOTERRADOS ===

  // Contar registros por sensor
  const sensorCount = filteredData.reduce((acc: any, d) => {
    acc[d.sensor_id] = (acc[d.sensor_id] || 0) + 1;
    return acc;
  }, {});

  // PieChart - Registros por sensor
  const pieData = Object.entries(sensorCount).map(([sensor, count]) => ({
    name: sensor,
    value: count,
  }));

  // ===============================
  // 📌 ESTADÍSTICAS AVANZADAS SOTERRADOS
  // ===============================

  const distanceValues = filteredData
    .map(d => d.distance)
    .filter(v => typeof v === "number" && !isNaN(v));

  const distanceTimestamps = filteredData
    .map(d => d.time)
    .filter((_, i) => typeof distanceValues[i] === "number");

  const stats = {
    count: distanceValues.length,
    mean: mean(distanceValues),
    median: median(distanceValues),
    mode: mode(distanceValues),
    min: Math.min(...distanceValues),
    max: Math.max(...distanceValues),
    range: Math.max(...distanceValues) - Math.min(...distanceValues),
    std: stdDev(distanceValues),
    variance: variance(distanceValues),
    stdError: stdError(distanceValues),
    cv: coefficientOfVariation(distanceValues),
    skewness: skewness(distanceValues),
    kurtosis: kurtosis(distanceValues),
    p10: percentile(distanceValues, 10),
    p25: percentile(distanceValues, 25),
    p50: percentile(distanceValues, 50),
    p75: percentile(distanceValues, 75),
    p90: percentile(distanceValues, 90),
    p95: percentile(distanceValues, 95),
    p99: percentile(distanceValues, 99),
    iqr: iqr(distanceValues),
    outliers: detectOutliers(distanceValues),
    outlierCount: detectOutliers(distanceValues).length,
    histogram: histogram(distanceValues, 12),
    qq: qqPlot(distanceValues),
    control: controlIMR(distanceValues),
    temporal: temporalAnalysis(distanceValues, distanceTimestamps),
    positions: analyzeByPosition(filteredData)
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
    unifiedDataMap.get(timeKey)[d.sensor_id] = d.distance;
  });

  // 3. Convertir a array y ordenar cronológicamente
  const unifiedChartData = Array.from(unifiedDataMap.values()).sort((a: any, b: any) => a.timestamp - b.timestamp);

  const COLORS = ["#FF8042", "#0088FE", "#00C49F", "#FFBB28", "#AA66CC", "#33B5E5", "#FF6666"];

  return (
    <div className="space-y-8 animate-fadeIn">

      {/* HEADER PAGE */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-200 pb-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-3">
            <Layers className="text-orange-600" size={32} />
            Analítica de Contenedores Soterrados
          </h1>
          <p className="text-slate-500 mt-2 text-sm">
            Monitoreo en tiempo real de niveles de llenado y distancia de sensores en contenedores.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={fetchUndergroundData}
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
              className="w-full bg-orange-600 hover:bg-orange-700 text-white px-4 py-2.5 rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition-all shadow-sm active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {loading ? <RefreshCw size={18} className="animate-spin" /> : <Upload size={18} />}
              {loading ? "Procesando..." : "Subir Archivo CSV"}
            </button>
            <input
              key={fileInputKey}
              id="csv-file-underground"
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
                  className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-all ${limit === val ? 'bg-white text-orange-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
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
                className="w-full pl-10 pr-3 py-2 bg-white border border-slate-300 rounded-lg text-xs text-slate-700 focus:ring-2 focus:ring-orange-500 outline-none"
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
                  ? 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100'
                  : 'bg-orange-50 text-orange-700 border-orange-200 hover:bg-orange-100'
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
                <div className="bg-orange-600 h-2 rounded-full transition-all duration-300" style={{ width: `${uploadProgress}%` }}></div>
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
          { label: "Muestras", value: stats.count, color: "slate" },
          { label: "Distancia Media", value: `${stats.mean.toFixed(2)} m`, color: "orange", highlight: true },
          { label: "Máximo", value: `${stats.max.toFixed(2)} m`, color: "slate" },
          { label: "Mínimo", value: `${stats.min.toFixed(2)} m`, color: "slate" },
          { label: "Mediana", value: `${stats.median.toFixed(2)} m`, color: "slate" },
          { label: "Outliers", value: stats.outlierCount, color: "red" },
        ].map((stat, idx) => (
          <div key={idx} className={`bg-white p-4 rounded-xl border border-slate-200 shadow-sm ${stat.highlight ? 'border-orange-200 bg-orange-50/50' : ''}`}>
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
            <BarChart2 size={18} className="text-orange-500" /> Registros por Sensor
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
            <Activity size={18} className="text-purple-500" /> Distribución de Distancias
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={histogramChartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="range" tick={{ fontSize: 10 }} height={50} angle={-15} textAnchor="end" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip contentStyle={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '8px' }} cursor={{ fill: '#f1f5f9' }} />
                <Bar dataKey="frequency" fill="#f97316" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="text-xs text-slate-500 mt-2 text-center italic">
            {Math.abs(stats.skewness) < 0.5 ? "Distribución normal" : stats.skewness > 0 ? "Sesgo positivo (Mayoría distancias cortas)" : "Sesgo negativo (Mayoría distancias largas)"}
          </p>
        </div>
      </div>

      {/* LINE CHART TIMELINE - FULL WIDTH */}
      <div className="w-full bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
        <h3 className="font-bold text-slate-800 mb-6 flex items-center gap-2">
          <Activity size={18} className="text-orange-500" /> Línea de Tiempo (Distancia medida)
        </h3>
        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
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
                <YAxis stroke="#94a3b8" fontSize={11} label={{ value: 'Distancia (m)', angle: -90, position: 'insideLeft', fill: '#94a3b8' }} />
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
          </ResponsiveContainer>
        </div>
      </div>

      {/* DATA TABLE */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
          <h3 className="font-bold text-slate-700 hover:text-orange-600 transition-colors cursor-pointer">Registros Detallados</h3>
          <span className="text-xs font-semibold px-3 py-1 bg-orange-100 text-orange-700 rounded-full">{filteredData.length} Items</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider text-xs">
                <th className="px-6 py-4 font-semibold">Sensor ID</th>
                <th className="px-6 py-4 font-semibold">Fecha / Hora</th>
                <th className="px-6 py-4 font-semibold">Distancia (m)</th>
                <th className="px-6 py-4 font-semibold">Posición</th>
                <th className="px-6 py-4 font-semibold">Batería</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredData.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-400">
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
                      <span className={`font-semibold ${d.distance < 0.5 ? 'text-red-500' : 'text-slate-700'}`}>{d.distance.toFixed(2)}</span>
                    </td>
                    <td className="px-6 py-3 text-slate-600 font-mono text-xs">{d.position || "N/A"}</td>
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
