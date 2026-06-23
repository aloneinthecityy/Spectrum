import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import type { Log } from "../interfaces/DashboardMetrics";
import { Header } from "../components/organisms";
import { 
  Search, 
  Filter, 
  Clock, 
  AlertCircle, 
  Info, 
  AlertTriangle, 
  Terminal, 
  Layers, 
  ChevronRight, 
  X, 
  Copy, 
  RotateCw
} from "lucide-react";

const Logs = () => {
  const { projectId } = useParams();
  const { token } = useAuth();

  
  const [logs, setLogs] = useState<Log[]>([]);
  const [filteredLogs, setFilteredLogs] = useState<Log[]>([]);
  const [projectName, setProjectName] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  
  // Search & Filters state
  const [searchTerm, setSearchTerm] = useState("");
  const [levelFilter, setLevelFilter] = useState<string>("all");
  const [endpointFilter, setEndpointFilter] = useState<string>("all");
  const [periodFilter, setPeriodFilter] = useState<string>("24h");
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(20);
  
  // Drawer state
  const [selectedLog, setSelectedLog] = useState<Log | null>(null);
  const [copied, setCopied] = useState(false);

  const fetchProjectName = async () => {
    try {
      const response = await fetch(
        `http://localhost:3001/projects/${projectId}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      const data = await response.json();
      if (data.name) {
        setProjectName(data.name.toUpperCase());
      }
    } catch (err) {
      console.error("Erro ao buscar nome do projeto", err);
    }
  };

  const fetchLogs = async (isManual = false) => {
    if (isManual) setRefreshing(true);
    try {
      const response = await fetch(`http://localhost:3001/logs/${projectId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (Array.isArray(data)) {
        setLogs(data);
      }
    } catch (err) {
      console.error("Erro ao buscar logs da API", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchProjectName();
    fetchLogs();
    const interval = setInterval(() => fetchLogs(false), 5000);
    return () => clearInterval(interval);
  }, [projectId, token]);

  // Extract distinct endpoints dynamically from logs
  const distinctEndpoints = Array.from(
    new Set(
      logs
        .map((log) => log.metadata?.route || log.metadata?.url)
        .filter(Boolean)
    )
  ) as string[];

  // Apply filters and search
  useEffect(() => {
    let result = [...logs];

    // 1. Period filter
    if (periodFilter !== "all") {
      const now = new Date().getTime();
      result = result.filter((log) => {
        const logTime = new Date(log.timestamp).getTime();
        const diffMinutes = (now - logTime) / (1000 * 60);
        
        if (periodFilter === "15m") return diffMinutes <= 15;
        if (periodFilter === "1h") return diffMinutes <= 60;
        if (periodFilter === "24h") return diffMinutes <= 24 * 60;
        return true;
      });
    }

    // 2. Level filter
    if (levelFilter !== "all") {
      result = result.filter((log) => log.level.toLowerCase() === levelFilter.toLowerCase());
    }

    // 3. Endpoint filter
    if (endpointFilter !== "all") {
      result = result.filter((log) => {
        const endpoint = log.metadata?.route || log.metadata?.url || "";
        return endpoint === endpointFilter;
      });
    }

    // 4. Search term
    if (searchTerm) {
      const lowerSearch = searchTerm.toLowerCase();
      result = result.filter((log) => {
        const msg = (log.message || "").toLowerCase();
        const route = (log.metadata?.route || log.metadata?.url || "").toLowerCase();
        const method = (log.metadata?.method || "").toLowerCase();
        const reqId = (log.metadata?.requestId || log.metadata?.traceId || "").toLowerCase();
        const level = (log.level || "").toLowerCase();
        const svc = (log.serviceName || "").toLowerCase();

        return (
          msg.includes(lowerSearch) ||
          route.includes(lowerSearch) ||
          method.includes(lowerSearch) ||
          reqId.includes(lowerSearch) ||
          level.includes(lowerSearch) ||
          svc.includes(lowerSearch)
        );
      });
    }

    setFilteredLogs(result);
  }, [logs, periodFilter, levelFilter, endpointFilter, searchTerm]);

  // Reset pagination to page 1 on filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, levelFilter, endpointFilter, periodFilter]);

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentLogs = filteredLogs.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredLogs.length / itemsPerPage);

  // Summary counts
  const totalCount = filteredLogs.length;
  const errorCount = filteredLogs.filter(l => l.level.toLowerCase() === "error").length;
  const warningCount = filteredLogs.filter(l => l.level.toLowerCase() === "warn" || l.level.toLowerCase() === "warning").length;
  const infoCount = filteredLogs.filter(l => l.level.toLowerCase() === "info").length;

  const formatTime = (timeStr: string) => {
    try {
      const d = new Date(timeStr);
      return d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
    } catch {
      return timeStr;
    }
  };

  const formatDateFull = (timeStr: string) => {
    try {
      const d = new Date(timeStr);
      return d.toLocaleString("pt-BR");
    } catch {
      return timeStr;
    }
  };

  const getLevelColor = (level: string) => {
    const lvl = level.toLowerCase();
    if (lvl === "error") return { text: "text-red-500", bg: "bg-red-500/10", border: "border-red-500/20", icon: AlertCircle, label: "ERROR" };
    if (lvl === "warn" || lvl === "warning") return { text: "text-amber-500", bg: "bg-amber-500/10", border: "border-amber-500/20", icon: AlertTriangle, label: "WARN" };
    return { text: "text-blue-500", bg: "bg-blue-500/10", border: "border-blue-500/20", icon: Info, label: "INFO" };
  };

  const handleCopyText = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };



  return (
    <div className="min-h-screen p-8 lg:p-12 relative overflow-hidden bg-bg text-text font-inter">
      {/* Background glow effect */}
      <div className="fixed top-[-10%] right-[-10%] w-150 h-150 bg-primary rounded-full blur-[180px] pointer-events-none opacity-10 z-0" />

      {/* Header */}
      <Header
        projectName={projectName}
        healthScore={logs.length > 0 ? (100 - (logs.filter(l => l.level.toLowerCase() === "error").length / logs.length) * 100).toFixed(0) : "100"}
        timeFilter="Últimas 24h"
      >
        <button
          onClick={() => fetchLogs(true)}
          disabled={refreshing}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-card border border-border text-sm font-semibold hover:bg-border transition-colors disabled:opacity-50"
          title="Recarregar logs manualmente"
        >
          <RotateCw size={16} className={refreshing ? "animate-spin" : ""} />
          Atualizar
        </button>
      </Header>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-8 relative z-10">
        <div className="bg-card border border-border rounded-3xl p-6 shadow-xl">
          <p className="text-xs text-textDim uppercase font-bold tracking-widest mb-1">Total de Logs</p>
          <p className="text-3xl font-bold text-text">{totalCount}</p>
          <p className="text-[10px] text-textDim mt-1">no filtro selecionado</p>
        </div>
        <div className="bg-card border border-border rounded-3xl p-6 shadow-xl">
          <p className="text-xs text-textDim uppercase font-bold tracking-widest mb-1">Erros</p>
          <p className="text-3xl font-bold text-red-500">{errorCount}</p>
          <p className="text-[10px] text-textDim mt-1">necessitam de atenção</p>
        </div>
        <div className="bg-card border border-border rounded-3xl p-6 shadow-xl">
          <p className="text-xs text-textDim uppercase font-bold tracking-widest mb-1">Warnings</p>
          <p className="text-3xl font-bold text-amber-500">{warningCount}</p>
          <p className="text-[10px] text-textDim mt-1">alertas do sistema</p>
        </div>
        <div className="bg-card border border-border rounded-3xl p-6 shadow-xl">
          <p className="text-xs text-textDim uppercase font-bold tracking-widest mb-1">Info</p>
          <p className="text-3xl font-bold text-blue-500">{infoCount}</p>
          <p className="text-[10px] text-textDim mt-1">operações normais</p>
        </div>
      </div>

      {/* Search & Filters Controls */}
      <div className="bg-card border border-border rounded-3xl p-6 mb-6 relative z-10 shadow-xl space-y-4">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-textDim" size={20} />
          <input
            type="text"
            placeholder="Buscar logs por mensagem, endpoint, palavra-chave ou ID de requisição..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-3 rounded-xl bg-bg border border-border text-text placeholder-textDim focus:outline-none focus:ring-2 focus:ring-primary transition-all"
          />
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Nível dropdown */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] uppercase font-bold tracking-widest text-textDim flex items-center gap-1.5">
              <Filter size={10} /> Nível
            </label>
            <select
              value={levelFilter}
              onChange={(e) => setLevelFilter(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-bg border border-border text-text focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="all">Todos os Níveis</option>
              <option value="info">INFO</option>
              <option value="warn">WARN</option>
              <option value="error">ERROR</option>
            </select>
          </div>

          {/* Endpoint dropdown */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] uppercase font-bold tracking-widest text-textDim flex items-center gap-1.5">
              <Layers size={10} /> Endpoint
            </label>
            <select
              value={endpointFilter}
              onChange={(e) => setEndpointFilter(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-bg border border-border text-text focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="all">Todos os Endpoints</option>
              {distinctEndpoints.map((ep) => (
                <option key={ep} value={ep}>
                  {ep}
                </option>
              ))}
            </select>
          </div>

          {/* Período dropdown */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] uppercase font-bold tracking-widest text-textDim flex items-center gap-1.5">
              <Clock size={10} /> Período
            </label>
            <select
              value={periodFilter}
              onChange={(e) => setPeriodFilter(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-bg border border-border text-text focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="15m">Últimos 15 min</option>
              <option value="1h">Última hora</option>
              <option value="24h">Últimas 24h</option>
              <option value="all">Todo o histórico</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Table */}
      <div className="bg-card border border-border rounded-3xl overflow-hidden relative z-10 shadow-xl">
        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-12 text-center text-textDim">
              Carregando logs...
            </div>
          ) : filteredLogs.length === 0 ? (
            <div className="p-12 text-center text-textDim">
              Nenhum log encontrado para os filtros selecionados.
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-border bg-card-apm text-textDim text-xs uppercase tracking-wider font-semibold">
                  <th className="py-4 px-6">Timestamp</th>
                  <th className="py-4 px-6 w-32">Nível</th>
                  <th className="py-4 px-6 w-48">Endpoint/Rota</th>
                  <th className="py-4 px-6">Mensagem</th>
                  <th className="py-4 px-6 text-right w-16"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {currentLogs.map((log) => {
                  const levelStyle = getLevelColor(log.level);
                  const endpoint = log.metadata?.route || log.metadata?.url || "-";
                  const method = log.metadata?.method || "";
                  
                  return (
                    <tr
                      key={log.id}
                      onClick={() => setSelectedLog(log)}
                      className="hover:bg-bg/40 cursor-pointer transition-colors group"
                    >
                      <td className="py-3.5 px-6 text-sm font-mono text-textDim">
                        {formatTime(log.timestamp)}
                      </td>
                      <td className="py-3.5 px-6">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border ${levelStyle.bg} ${levelStyle.text} ${levelStyle.border}`}>
                          <levelStyle.icon size={12} className="shrink-0" />
                          {levelStyle.label}
                        </span>
                      </td>
                      <td className="py-3.5 px-6 text-sm font-mono text-text overflow-hidden text-ellipsis max-w-[190px] whitespace-nowrap">
                        {method && <span className="font-bold text-primary mr-1.5">{method}</span>}
                        {endpoint}
                      </td>
                      <td className="py-3.5 px-6 text-sm text-textDim group-hover:text-text transition-colors max-w-xs md:max-w-md overflow-hidden text-ellipsis whitespace-nowrap">
                        {log.message}
                      </td>
                      <td className="py-3.5 px-6 text-right">
                        <ChevronRight size={16} className="text-textDim opacity-0 group-hover:opacity-100 transition-opacity" />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="bg-card-apm border-t border-border px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
            <span className="text-xs text-textDim font-medium">
              Mostrando <span className="text-text font-bold">{indexOfFirstItem + 1}</span> a{" "}
              <span className="text-text font-bold">{Math.min(indexOfLastItem, filteredLogs.length)}</span> de{" "}
              <span className="text-text font-bold">{filteredLogs.length}</span> logs
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="px-3.5 py-1.5 rounded-lg border border-border text-xs font-semibold text-textDim hover:text-text hover:bg-bg transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Anterior
              </button>
              <span className="text-xs font-semibold text-textDim px-2">
                Página <span className="text-text font-bold">{currentPage}</span> de <span className="text-text font-bold">{totalPages}</span>
              </span>
              <button
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="px-3.5 py-1.5 rounded-lg border border-border text-xs font-semibold text-textDim hover:text-text hover:bg-bg transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Próximo
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Side Detail Drawer Panel */}
      {selectedLog && (
        <>
          {/* Overlay */}
          <div
            onClick={() => setSelectedLog(null)}
            className="fixed inset-0 bg-black/60 backdrop-blur-xs z-40 transition-opacity duration-300"
          />

          {/* Drawer content */}
          <div className="fixed top-0 right-0 h-full w-full sm:w-160 max-w-2xl bg-card border-l border-border shadow-2xl z-50 flex flex-col transition-all duration-300 animate-slide-in">
            {/* Header */}
            <div className="p-6 border-b border-border bg-bg/50 flex items-center justify-between">
              <div className="flex items-center gap-3">
                {(() => {
                  const levelColor = getLevelColor(selectedLog.level);
                  const IconComponent = levelColor.icon;
                  return (
                    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${levelColor.bg} ${levelColor.text} ${levelColor.border}`}>
                      <IconComponent size={12} className="shrink-0" />
                      {levelColor.label}
                    </span>
                  );
                })()}
                <h3 className="text-lg font-bold text-text">Detalhes do Log</h3>
              </div>
              <button
                onClick={() => setSelectedLog(null)}
                className="p-1.5 rounded-lg text-textDim hover:text-text hover:bg-border transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            {/* Content Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Message block */}
              <div>
                <p className="text-xs uppercase font-bold tracking-widest text-textDim mb-2">Mensagem</p>
                <div className="bg-bg border border-border rounded-xl p-4 font-medium text-text text-sm break-all leading-relaxed whitespace-pre-wrap">
                  {selectedLog.message}
                </div>
              </div>

              {/* Grid Metadata details */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-bg/40 border border-border/80 rounded-xl p-4">
                  <p className="text-xs uppercase font-bold tracking-widest text-textDim mb-1">Timestamp</p>
                  <p className="text-sm font-semibold text-text">{formatDateFull(selectedLog.timestamp)}</p>
                </div>
                <div className="bg-bg/40 border border-border/80 rounded-xl p-4">
                  <p className="text-xs uppercase font-bold tracking-widest text-textDim mb-1">Serviço</p>
                  <p className="text-sm font-semibold text-primary">{selectedLog.serviceName || "desconhecido"}</p>
                </div>
              </div>

              {/* Endpoint Details */}
              {(selectedLog.metadata?.route || selectedLog.metadata?.url) && (
                <div className="bg-bg/40 border border-border/80 rounded-xl p-4 space-y-3">
                  <p className="text-xs uppercase font-bold tracking-widest text-textDim">Endpoint / Rota</p>
                  <div className="flex items-center justify-between">
                    <div className="font-mono text-sm">
                      {selectedLog.metadata?.method && (
                        <span className="font-bold text-primary mr-2 bg-primary/10 px-2 py-0.5 rounded border border-primary/20">
                          {selectedLog.metadata.method}
                        </span>
                      )}
                      <span className="text-text">{selectedLog.metadata?.route || selectedLog.metadata?.url}</span>
                    </div>

                  </div>
                  
                  {selectedLog.metadata?.durationMs !== undefined && (
                    <div className="pt-2 border-t border-border flex justify-between text-xs text-textDim">
                      <span>Latência de resposta:</span>
                      <span className="font-bold text-text">{selectedLog.metadata.durationMs}ms</span>
                    </div>
                  )}

                  {selectedLog.metadata?.statusCode !== undefined && (
                    <div className="flex justify-between text-xs text-textDim">
                      <span>Status HTTP:</span>
                      <span className={`font-bold ${selectedLog.metadata.statusCode >= 400 ? 'text-red-500' : 'text-emerald-500'}`}>
                        {selectedLog.metadata.statusCode}
                      </span>
                    </div>
                  )}
                </div>
              )}

              {/* APM & Request ID correlation */}
              {(selectedLog.metadata?.requestId || selectedLog.metadata?.traceId) && (
                <div className="bg-bg/40 border border-border/80 rounded-xl p-4 space-y-2">
                  <div className="flex justify-between items-center">
                    <p className="text-xs uppercase font-bold tracking-widest text-textDim">Trace ID / Request ID</p>
                    <button
                      onClick={() => handleCopyText(selectedLog.metadata?.requestId || selectedLog.metadata?.traceId)}
                      className="text-xs text-primary hover:text-primary/80 flex items-center gap-1"
                    >
                      <Copy size={12} /> {copied ? "Copiado!" : "Copiar"}
                    </button>
                  </div>
                  <p className="font-mono text-sm font-bold text-text select-all">
                    {selectedLog.metadata?.requestId || selectedLog.metadata?.traceId}
                  </p>
                  <div className="pt-2 mt-1 border-t border-border/60">
                    <p className="text-xs text-textDim">
                      Conecta esses logs com o rastreamento do APM para correlacionar problemas.
                    </p>
                  </div>
                </div>
              )}

              {/* Stack Trace for Errors */}
              {selectedLog.level.toLowerCase() === "error" && (
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <p className="text-xs uppercase font-bold tracking-widest text-textDim flex items-center gap-1.5">
                      <Terminal size={14} /> Stack Trace
                    </p>
                    <button
                      onClick={() => handleCopyText(selectedLog.metadata?.stack || selectedLog.metadata?.reason || selectedLog.message)}
                      className="text-xs text-primary hover:text-primary/80 flex items-center gap-1"
                    >
                      <Copy size={12} /> Copiar Stack
                    </button>
                  </div>
                  <pre className="bg-slate-950 text-slate-300 font-mono text-xs p-4 rounded-xl border border-border overflow-x-auto whitespace-pre leading-relaxed max-h-80 select-all">
                    {selectedLog.metadata?.stack || selectedLog.metadata?.reason || "Nenhum stack trace adicional anexado."}
                  </pre>
                </div>
              )}

              {/* Generic Metadata (if any other properties exist) */}
              {Object.keys(selectedLog.metadata || {}).filter(k => !["route", "url", "method", "durationMs", "statusCode", "requestId", "traceId", "stack", "reason"].includes(k)).length > 0 && (
                <div>
                  <p className="text-xs uppercase font-bold tracking-widest text-textDim mb-2">Metadados Adicionais</p>
                  <pre className="bg-bg border border-border p-4 rounded-xl font-mono text-xs text-textDim overflow-x-auto">
                    {JSON.stringify(
                      Object.keys(selectedLog.metadata).reduce((acc: any, key) => {
                        if (!["route", "url", "method", "durationMs", "statusCode", "requestId", "traceId", "stack", "reason"].includes(key)) {
                          acc[key] = selectedLog.metadata[key];
                        }
                        return acc;
                      }, {}),
                      null,
                      2
                    )}
                  </pre>
                </div>
              )}
            </div>
            
            {/* Drawer Footer */}
            <div className="p-6 border-t border-border bg-bg/50 flex justify-end gap-3">
              <button
                onClick={() => setSelectedLog(null)}
                className="px-5 py-2.5 rounded-xl border border-border text-sm font-semibold hover:bg-border transition-colors text-textDim hover:text-text"
              >
                Fechar
              </button>

            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Logs;
