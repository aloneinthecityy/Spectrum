import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { Plus, LayoutGrid, Key as KeyIcon, ChevronRight, Eye, Copy, AlertTriangle, X, Activity, Monitor, FileText, Shield, Lock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface Project {
  id: string;
  name: string;
  apiKey: string;
  createdAt: string;
}

const Projects = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [projectName, setProjectName] = useState('');
  const [loading, setLoading] = useState(true);
  const [visibleKeys, setVisibleKeys] = useState<Set<string>>(new Set());
  const [warningProjectId, setWarningProjectId] = useState<string | null>(null);
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const fetchProjects = async () => {
    try {
      const response = await axios.get('http://localhost:3001/projects', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setProjects(response.data);
    } catch (err) {
      console.error('Erro ao buscar projetos');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectName) return;

    try {
      await axios.post('http://localhost:3001/projects', 
        { name: projectName },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setProjectName('');
      fetchProjects();
    } catch (err) {
      alert('Erro ao criar projeto');
    }
  };

  const handleShowAPIKeyWarning = (projectId: string) => {
    setWarningProjectId(projectId);
  };

  const handleConfirmAndCopy = (apiKey: string, projectId: string) => {
    setVisibleKeys(new Set([...visibleKeys, projectId]));
    setWarningProjectId(null);
    navigator.clipboard.writeText(apiKey);
    alert('API Key copiada com segurança!');
  };

  const toggleKeyVisibility = (projectId: string) => {
    const newVisibleKeys = new Set(visibleKeys);
    if (newVisibleKeys.has(projectId)) {
      newVisibleKeys.delete(projectId);
    } else {
      newVisibleKeys.add(projectId);
    }
    setVisibleKeys(newVisibleKeys);
  };

  useEffect(() => { fetchProjects(); }, [token]);

  return (
    <div className="min-h-screen p-8 lg:p-12 bg-bg relative overflow-hidden text-text font-inter">
      {/* Background glow sphere effects */}
      <div className="fixed top-[-10%] right-[-10%] w-150 h-150 bg-primary rounded-full blur-[180px] pointer-events-none opacity-10 z-0" />
      <div className="fixed bottom-[-10%] left-[-10%] w-150 h-150 bg-primary rounded-full blur-[180px] pointer-events-none opacity-5 z-0" />

      <header className="flex justify-between items-center mb-12 max-w-6xl mx-auto relative z-10">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Meus Projetos</h1>
          <p className="text-textDim text-sm mt-1">Selecione um projeto para ver as métricas</p>
        </div>
        <button 
          onClick={logout} 
          className="text-sm font-semibold text-textDim hover:text-text bg-card border border-border px-4 py-2 rounded-xl transition-all cursor-pointer shadow-sm hover:shadow-primary/5 active:scale-95"
        >
          Sair da conta
        </button>
      </header>

      <main className="max-w-6xl mx-auto relative z-10">
        {/* Formulário para Novo Projeto */}
        <form onSubmit={handleCreateProject} className="mb-12 flex flex-col sm:flex-row gap-4 bg-card border border-border p-6 rounded-3xl shadow-xl">
          <input 
            type="text" 
            placeholder="Nome do novo projeto (ex: API de Produção)"
            className="flex-1 px-4 py-3 bg-bg border border-border rounded-xl text-text placeholder-textDim focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
            value={projectName}
            onChange={(e) => setProjectName(e.target.value)}
            required
          />
          <button 
            type="submit" 
            className="bg-primary hover:bg-primary/95 text-white px-6 py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-lg shadow-primary/20 transform active:scale-[0.98] cursor-pointer"
          >
            <Plus size={20} /> Criar Projeto
          </button>
        </form>

        {loading ? (
          <p className="text-center text-textDim py-12">Carregando projetos...</p>
        ) : projects.length === 0 ? (
          <div className="text-center text-textDim py-12 bg-card border border-border rounded-3xl">
            Nenhum projeto cadastrado. Crie um projeto acima para começar a monitorar.
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {projects.map(project => (
                <div 
                  key={project.id}
                  className="group bg-card border border-border p-6 rounded-3xl hover:border-primary/50 hover:shadow-2xl transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex justify-between items-start mb-5">
                      <div className="bg-primary/15 p-2.5 rounded-xl text-primary">
                        <LayoutGrid size={24} />
                      </div>
                      <ChevronRight size={20} className="text-textDim group-hover:text-primary transition-colors" />
                    </div>
                    
                    <h3 className="text-xl font-bold mb-1 text-text truncate">{project.name}</h3>
                    <p className="text-textDim text-xs mb-5">Criado em {new Date(project.createdAt).toLocaleDateString('pt-BR')}</p>
                    
                    {/* API Key section */}
                    <div className="bg-bg p-3.5 rounded-xl border border-border flex items-center justify-between mb-6">
                      <div className="flex items-center gap-2 overflow-hidden flex-1 mr-2">
                        <KeyIcon size={14} className="text-textDim shrink-0" />
                        <code className="text-[10px] text-text font-mono truncate">
                          {visibleKeys.has(project.id) ? project.apiKey : '•'.repeat(32)}
                        </code>
                      </div>
                      <div className="flex gap-2.5 shrink-0">
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleKeyVisibility(project.id);
                          }}
                          className="text-textDim hover:text-primary transition-colors cursor-pointer"
                          title="Mostrar/Ocultar API Key"
                        >
                          <Eye size={16} />
                        </button>
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            handleShowAPIKeyWarning(project.id);
                          }}
                          className="text-primary hover:text-primary/80 transition-colors cursor-pointer font-bold"
                          title="Copiar API Key"
                        >
                          <Copy size={16} />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Botões de Ação */}
                  <div className="grid grid-cols-2 gap-3 mt-2">
                    <button 
                      onClick={() => navigate(`/dashboard/${project.id}`)}
                      className="w-full bg-primary hover:bg-primary/95 text-white px-4 py-2.5 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-1.5 shadow-md shadow-primary/10 cursor-pointer active:scale-98"
                    >
                      <LayoutGrid size={14} /> Dashboard
                    </button>
                    <button 
                      onClick={() => navigate(`/apm/${project.id}`)}
                      className="w-full bg-bg border border-border hover:border-primary/40 px-4 py-2.5 rounded-xl font-semibold text-xs transition-all flex items-center justify-center gap-1.5 hover:text-primary cursor-pointer active:scale-98"
                    >
                      <Activity size={14} /> APM
                    </button>
                    <button 
                      onClick={() => navigate(`/rum/${project.id}`)}
                      className="w-full bg-bg border border-border hover:border-primary/40 px-4 py-2.5 rounded-xl font-semibold text-xs transition-all flex items-center justify-center gap-1.5 hover:text-primary cursor-pointer active:scale-98"
                    >
                      <Monitor size={14} /> RUM
                    </button>
                    <button 
                      onClick={() => navigate(`/logs/${project.id}`)}
                      className="w-full bg-indigo-600/10 hover:bg-indigo-600 hover:text-white px-4 py-2.5 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-1.5 text-indigo-400 border border-indigo-500/20 hover:border-transparent cursor-pointer active:scale-98"
                    >
                      <FileText size={14} /> Logs
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Modal de Aviso de Segurança */}
            {warningProjectId && (
              <>
                <div 
                  onClick={() => setWarningProjectId(null)}
                  className="fixed inset-0 bg-black/60 backdrop-blur-xs z-40 transition-opacity duration-300"
                />
                <div className="fixed inset-0 flex items-center justify-center z-50 p-4 animate-slide-in">
                  <div className="bg-card border border-border rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-5">
                    <div className="flex items-center gap-3">
                      <AlertTriangle size={24} className="text-amber-500" />
                      <h2 className="text-xl font-bold text-text">Aviso de Segurança</h2>
                      <button
                        onClick={() => setWarningProjectId(null)}
                        className="ml-auto text-textDim hover:text-text transition-colors p-1.5 rounded-lg hover:bg-border cursor-pointer"
                      >
                        <X size={18} />
                      </button>
                    </div>
                    
                    <div className="space-y-4 text-sm">
                      <p className="text-textDim leading-relaxed flex items-start gap-2">
                        <Lock size={16} className="text-primary shrink-0 mt-0.5" />
                        <span>Sua <strong>API Key</strong> funciona como a assinatura do seu projeto. Nunca a exponha ou compartilhe publicamente.</span>
                      </p>
                      
                      <div className="bg-bg border border-border rounded-2xl p-4 space-y-2 text-xs text-textDim">
                        <p className="font-bold text-text flex items-center gap-1.5">
                          <Shield size={14} className="text-primary" />
                          Recomendações de Segurança:
                        </p>
                        <ul className="list-disc list-inside space-y-1 ml-1 leading-relaxed">
                          <li>Use variáveis de ambiente (.env)</li>
                          <li>Não commite chaves de API no Git/GitHub</li>
                          <li>Mantenha as chaves em gerenciadores seguros</li>
                        </ul>
                      </div>

                      <p className="text-xs text-amber-500 font-semibold flex items-center gap-1 bg-amber-500/10 p-2.5 rounded-xl border border-amber-500/20">
                        Atenção: Evite salvar chaves hardcoded no código!
                      </p>

                      <div className="flex gap-3 pt-2">
                        <button
                          onClick={() => setWarningProjectId(null)}
                          className="flex-1 px-4 py-2.5 bg-bg border border-border hover:bg-border text-textDim hover:text-text rounded-xl font-semibold text-xs transition-colors cursor-pointer"
                        >
                          Cancelar
                        </button>
                        <button
                          onClick={() => handleConfirmAndCopy(
                            projects.find(p => p.id === warningProjectId)?.apiKey || '',
                            warningProjectId
                          )}
                          className="flex-1 px-4 py-2.5 bg-primary hover:bg-primary/95 text-white rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-1.5 shadow-lg shadow-primary/20 cursor-pointer"
                        >
                          <Copy size={14} /> Copiar Chave
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}
          </>
        )}
      </main>
    </div>
  );
}

export default Projects;