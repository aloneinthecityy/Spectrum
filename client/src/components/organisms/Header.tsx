import { useState, useEffect } from 'react';
import { Layers, LayoutGrid, Activity, Monitor, FileText, ArrowLeft, Menu, X } from 'lucide-react';
import { Link, useLocation, useParams } from 'react-router-dom';
import type { HeaderProps } from '../../interfaces/DashboardTemplateProps';

export function Header({ projectName, children }: HeaderProps & { children?: React.ReactNode }) {
  const { projectId } = useParams();
  const location = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const tabs = [
    { name: 'Dashboard', path: `/dashboard/${projectId}`, icon: LayoutGrid },
    { name: 'APM', path: `/apm/${projectId}`, icon: Activity },
    { name: 'RUM', path: `/rum/${projectId}`, icon: Monitor },
    { name: 'Logs', path: `/logs/${projectId}`, icon: FileText },
  ];

  const path = location.pathname.toLowerCase();
  let pageTitle = "Overview";
  if (path.includes("/dashboard/")) {
    pageTitle = "Dashboard";
  } else if (path.includes("/apm/")) {
    pageTitle = "APM";
  } else if (path.includes("/rum/")) {
    pageTitle = "RUM";
  } else if (path.includes("/logs/")) {
    pageTitle = "Logs";
  }

  useEffect(() => {
    document.title = `${pageTitle} | Spectrum`;
  }, [pageTitle]);

  return (
    <header className={`flex flex-col gap-6 mb-12 relative ${isSidebarOpen ? 'z-[9999]' : 'z-10'}`}>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          {/* Hamburger Menu Button */}
          {projectId && (
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="p-3 rounded-2xl bg-card border border-border text-textDim hover:text-text hover:bg-border/60 transition-all cursor-pointer flex items-center justify-center shadow-lg hover:shadow-primary/5 active:scale-95"
              title="Abrir navegação lateral"
            >
              <Menu size={22} />
            </button>
          )}

          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center shadow-2xl bg-primary shadow-primary/30"
          >
            <Layers size={28} color="white" />
          </div>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-bold tracking-tighter">
                {pageTitle} <span className="text-primary">Spectrum</span>
              </h1>
              <span className="px-3 py-1 rounded-full text-[10px] font-mono font-bold border text-primary border-primary/40 bg-primary/5">
                {projectName}
              </span>
            </div>
            <div className="flex items-center gap-2 mt-1.5 text-xs font-medium text-textDim">
              <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_#10b981]"></div>
              <span>MONITORAMENTO ATIVO</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {children}
        </div>
      </div>

      {/* Sidebar Overlay and Container */}
      {projectId && isSidebarOpen && (
        <>
          {/* Backdrop Overlay */}
          <div
            onClick={() => setIsSidebarOpen(false)}
            className="fixed inset-0 bg-black/60 backdrop-blur-xs z-[9998] transition-opacity duration-300"
          />

          {/* Lateral Drawer Menu */}
          <div className="fixed top-0 left-0 h-full w-72 bg-card border-r border-border shadow-2xl z-[9999] flex flex-col animate-slide-in-left">
            {/* Sidebar Header */}
            <div className="p-6 border-b border-border flex items-center justify-between bg-bg/40">
              <div className="flex items-center gap-3">
                <Layers size={22} className="text-primary" />
                <span className="font-bold text-text tracking-tight">Spectrum</span>
              </div>
              <button
                onClick={() => setIsSidebarOpen(false)}
                className="p-1.5 rounded-lg text-textDim hover:text-text hover:bg-border transition-colors cursor-pointer"
                title="Fechar menu"
              >
                <X size={18} />
              </button>
            </div>

            {/* Project Context */}
            <div className="p-6 border-b border-border bg-bg/10">
              <p className="text-[10px] uppercase font-bold tracking-widest text-textDim mb-2">Projeto Monitorado</p>
              <div className="bg-primary/5 border border-primary/20 rounded-xl px-4 py-2.5 font-mono text-center font-bold text-xs text-primary truncate">
                {projectName}
              </div>
            </div>

            {/* Sidebar Navigation Links */}
            <div className="flex-1 p-4 space-y-2 overflow-y-auto">
              <Link
                to="/projects"
                onClick={() => setIsSidebarOpen(false)}
                className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-textDim hover:text-text hover:bg-bg/60 transition-all"
              >
                <ArrowLeft size={18} />
                <span>Voltar para Projetos</span>
              </Link>
              
              <div className="h-[1px] bg-border my-2 mx-2" />

              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = location.pathname.startsWith(tab.path.split('?')[0]);
                return (
                  <Link
                    key={tab.name}
                    to={tab.path}
                    onClick={() => setIsSidebarOpen(false)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                      isActive
                        ? 'bg-primary text-white shadow-lg shadow-primary/20'
                        : 'text-textDim hover:text-text hover:bg-bg/60'
                    }`}
                  >
                    <Icon size={18} />
                    <span>{tab.name}</span>
                  </Link>
                );
              })}
            </div>

            {/* Sidebar Footer */}
            <div className="p-6 border-t border-border bg-bg/20 text-center text-[10px] text-textDim uppercase font-bold tracking-widest">
              Spectrum Telemetry &copy; 2026
            </div>
          </div>
        </>
      )}
    </header>
  );
}
