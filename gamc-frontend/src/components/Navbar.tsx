import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { LogOut, Menu, UserCircle } from "lucide-react";
import { useState } from "react";

export default function Navbar() {
  const { user, logout } = useAuth();
  const role = user?.role;
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const NavLink = ({ to, label }: { to: string, label: string }) => {
    const isActive = location.pathname === to;
    return (
      <Link
        to={to}
        className={`px-4 py-2 text-sm font-medium rounded-lg transition-all
          ${isActive
            ? "bg-blue-50 text-blue-700 shadow-sm"
            : "text-slate-600 hover:text-blue-600 hover:bg-slate-50"
          }`}
      >
        {label}
      </Link>
    );
  };

  return (
    <nav className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-sm px-4 md:px-8 h-16 flex items-center justify-between">

      {/* BRANDING */}
      <div className="flex items-center gap-3">
        <img
          src="/logo.png"
          alt="Escudo Cochabamba"
          className="h-10 w-10 object-contain drop-shadow-sm"
        />
        <div className="hidden md:block leading-tight">
          <h1 className="text-slate-900 font-bold text-sm tracking-wide">MONITOREO AMBIENTAL</h1>
          <p className="text-slate-400 text-[10px] font-semibold tracking-wider uppercase">Cochabamba</p>
        </div>
      </div>

      {/* DESKTOP MENU */}
      <div className="hidden md:flex items-center gap-2">
        {role && <NavLink to="/" label="Inicio" />}
        {role === "ADMIN_SISTEMA" && <NavLink to="/users" label="Funcionarios" />}
        {["ADMIN_SISTEMA", "DIRECTOR_DGEYCI", "ALCALDE_GAMC"].includes(role) && <NavLink to="/air" label="Calidad Aire" />}
        {["ADMIN_SISTEMA", "DIRECTOR_DGEYCI"].includes(role) && <NavLink to="/noise" label="Ruido Urbano" />}
        {["ADMIN_SISTEMA", "DIRECTOR_DGEYCI"].includes(role) && <NavLink to="/underground" label="Soterrados" />}
        {["ADMIN_SISTEMA", "DIRECTOR_DGEYCI"].includes(role) && <NavLink to="/underground/predict" label="Predicciones" />}
      </div>

      {/* USER ACTIONS */}
      <div className="flex items-center gap-4">
        {role ? (
          <>
            <div className="hidden md:flex items-center gap-2 text-right">
              <div className="bg-slate-100 p-1.5 rounded-full text-slate-400">
                <UserCircle size={20} />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-700">{user?.full_name?.split(' ')[0]}</p>
                <p className="text-[10px] text-slate-400 font-medium uppercase">{role.replace('_', ' ')}</p>
              </div>
            </div>

            <div className="h-8 w-px bg-slate-200 hidden md:block"></div>

            <button
              onClick={handleLogout}
              className="flex items-center gap-2 text-slate-500 hover:text-red-600 transition-colors text-sm font-medium px-2"
              title="Cerrar Sesión"
            >
              <LogOut size={18} />
              <span className="hidden md:inline">Salir</span>
            </button>

            {/* Mobile Menu Button */}
            <button className="md:hidden text-slate-600" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
              <Menu size={24} />
            </button>
          </>
        ) : (
          <Link to="/login" className="text-blue-600 font-medium text-sm hover:underline">Acceder</Link>
        )}
      </div>

      {/* MOBILE MENU DROPDOWN */}
      {mobileMenuOpen && (
        <div className="absolute top-16 left-0 w-full bg-white border-b border-slate-200 p-4 flex flex-col gap-2 md:hidden shadow-lg animate-fadeIn">
          <Link to="/" className="p-3 bg-slate-50 rounded text-slate-700 font-medium">Inicio</Link>
          <Link to="/users" className="p-3 bg-slate-50 rounded text-slate-700 font-medium">Funcionarios</Link>
          <Link to="/air" className="p-3 bg-slate-50 rounded text-slate-700 font-medium">Aire</Link>
        </div>
      )}
    </nav>
  );
}

