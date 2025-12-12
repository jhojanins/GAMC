import Navbar from "../components/Navbar";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* NAVBAR */}
      <Navbar />

      {/* CONTENIDO PRINCIPAL */}
      <main className="flex-1 w-full mx-auto p-6 md:p-8 animate-fadeIn">
        {children}
      </main>

      {/* FOOTER SIMPLE */}
      <footer className="py-6 text-center text-slate-400 text-xs border-t border-slate-200 mt-auto">
        <p>© 2025 Gobierno Autónomo Municipal de Cochabamba - Todos los derechos reservados.</p>
      </footer>
    </div>
  );
}
