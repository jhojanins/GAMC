import { useState } from "react";
import { API } from "../api/BaseUrl";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { User, Lock, MapPin, Activity } from "lucide-react";

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setLoading(true);

    try {
      const res = await API.post("/api/auth/login", { email, password });
      const userData = res.data.user;
      login(userData);

      if (userData.role === "ADMIN_SISTEMA") navigate("/users");
      else navigate("/");
    } catch (error) {
      setErrorMsg("Credenciales incorrectas. Verifique su acceso.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-slate-50">

      {/* SECCIÓN IZQUIERDA - BRANDING & INSTITUCIONAL */}
      <div className="hidden lg:flex w-1/2 bg-[#0f172a] relative overflow-hidden flex-col justify-between p-12 text-white">

        {/* Fondo decorativo abstracto (mapa de calor / nodos) */}
        <div className="absolute inset-0 opacity-20">
          <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
            <path d="M0 100 C 20 0 50 0 100 100 Z" fill="#3b82f6" />
            <circle cx="20" cy="30" r="10" fill="#d97706" className="animate-pulse" />
            <circle cx="80" cy="70" r="5" fill="#3b82f6" className="animate-pulse" />
          </svg>
        </div>

        <div className="relative z-10 animate-fadeIn">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-white/10 rounded-lg backdrop-blur-sm border border-white/20">
              <Activity size={24} className="text-amber-400" />
            </div>
            <span className="text-sm font-semibold tracking-widest uppercase text-slate-400">
              Sistema de Monitoreo Ambiental
            </span>
          </div>

          <h1 className="text-5xl font-bold font-serif leading-tight">
            Gobierno Autónomo <br />
            <span className="text-blue-400">Municipal de Cochabamba</span>
          </h1>
          <p className="mt-4 text-slate-300 text-lg max-w-md leading-relaxed">
            Plataforma centralizada para la gestión inteligente de sensores urbanos.
            Supervisión en tiempo real de calidad del aire, ruido y redes soterradas.
          </p>
        </div>

        <div className="relative z-10 flex gap-8 text-sm text-slate-400 font-medium">
          <div className="flex items-center gap-2">
            <MapPin size={16} className="text-amber-500" />
            <span>Cochabamba, Bolivia</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
            <span>Sistemas Operativos</span>
          </div>
        </div>
      </div>

      {/* SECCIÓN DERECHA - LOGIN FORM */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 lg:p-16">
        <div className="w-full max-w-md space-y-8 animate-fadeIn">

          <div className="text-center lg:text-left">
            <h2 className="text-3xl font-bold text-slate-900">Bienvenido</h2>
            <p className="mt-2 text-slate-600">
              Ingrese sus credenciales institucionales para acceder al panel de control.
            </p>
          </div>

          {errorMsg && (
            <div className="bg-red-50 border-l-4 border-red-500 text-red-700 p-4 rounded-r shadow-sm flex items-start">
              <div className="mr-2">⚠️</div>
              <p className="text-sm font-medium">{errorMsg}</p>
            </div>
          )}

          <form className="mt-8 space-y-6" onSubmit={handleLogin}>
            <div className="space-y-5">

              <div className="relative group">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1 block">
                  Correo Institucional
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400 group-focus-within:text-blue-600 transition-colors">
                    <User size={20} />
                  </div>
                  <input
                    type="email"
                    required
                    className="block w-full pl-10 pr-3 py-3 border border-slate-300 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all shadow-sm bg-white"
                    placeholder="funcionario@cochabamba.bo"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              <div className="relative group">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1 block">
                  Contraseña
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400 group-focus-within:text-blue-600 transition-colors">
                    <Lock size={20} />
                  </div>
                  <input
                    type="password"
                    required
                    className="block w-full pl-10 pr-3 py-3 border border-slate-300 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all shadow-sm bg-white"
                    placeholder="••••••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
              </div>

            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <input
                  id="remember-me"
                  name="remember-me"
                  type="checkbox"
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label htmlFor="remember-me" className="ml-2 block text-sm text-slate-600">
                  Recordar sesión
                </label>
              </div>

              <div className="text-sm">
                <a href="#" className="font-medium text-blue-600 hover:text-blue-500 hover:underline">
                  ¿Olvidó su contraseña?
                </a>
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={loading}
                className={`group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-semibold rounded-lg text-white ${loading ? "bg-slate-400 cursor-not-allowed" : "bg-blue-800 hover:bg-blue-900 shadow-lg shadow-blue-900/30"
                  } focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all transform active:scale-[0.99]`}
              >
                {loading ? "Verificando..." : "Acceder al Sistema"}
              </button>
            </div>

            <div className="pt-6 border-t border-slate-200">
              <p className="text-center text-xs text-slate-400">
                © 2025 Gobierno Autónomo Municipal de Cochabamba <br />
                Departamento de Innovación Tecnológica (DIT)
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
