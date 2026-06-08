import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { Plus, LayoutGrid, Key as KeyIcon, ChevronRight, Eye, Copy, AlertTriangle, X } from 'lucide-react';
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
      fetchProjects(); // Atualiza a lista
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
    alert('✅ API Key copiada com segurança!');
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
    <div className="min-h-screen p-8 bg-slate-950 text-white">
      <header className="flex justify-between items-center mb-12 max-w-6xl mx-auto">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Meus Projetos</h1>
          <p className="text-slate-400">Selecione um projeto para ver as métricas</p>
        </div>
        <button onClick={logout} className="text-sm text-slate-500 hover:text-white transition-colors">
          Sair da conta
        </button>
      </header>

      <main className="max-w-6xl mx-auto">
        {/* Formulário para Novo Projeto */}
        <form onSubmit={handleCreateProject} className="mb-12 flex gap-4 bg-slate-900 p-6 rounded-2xl border border-slate-800">
          <input 
            type="text" 
            placeholder="Nome do novo projeto (ex: API de Produção)"
            className="flex-1 p-3 bg-slate-800 border border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={projectName}
            onChange={(e) => setProjectName(e.target.value)}
          />
          <button type="submit" className="bg-blue-600 hover:bg-blue-700 px-6 py-3 rounded-lg font-bold flex items-center gap-2 transition-colors">
            <Plus size={20} /> Criar Projeto
          </button>
        </form>

        {loading ? (
          <p>Carregando projetos...</p>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {projects.map(project => (
                <div 
                  key={project.id}
                  className="group bg-slate-900 border border-slate-800 p-6 rounded-2xl hover:border-blue-500/50 transition-all"
                >
                  <div className="flex justify-between items-start mb-4">
                    <div className="bg-blue-500/10 p-2 rounded-lg text-blue-500">
                      <LayoutGrid size={24} />
                    </div>
                    <ChevronRight size={20} className="text-slate-600 group-hover:text-blue-500 transition-colors" />
                  </div>
                  
                  <h3 className="text-xl font-bold mb-1">{project.name}</h3>
                  <p className="text-slate-500 text-xs mb-4">Criado em {new Date(project.createdAt).toLocaleDateString()}</p>
                  
                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 flex items-center justify-between group/key mb-4">
                    <div className="flex items-center gap-2 overflow-hidden flex-1">
                      <KeyIcon size={14} className="text-slate-500 shrink-0" />
                      <code className="text-[10px] text-slate-400 truncate">
                        {visibleKeys.has(project.id) ? project.apiKey : '•'.repeat(32)}
                      </code>
                    </div>
                    <div className="flex gap-1 ml-2">
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleKeyVisibility(project.id);
                        }}
                        className="text-[10px] font-bold text-slate-500 hover:text-blue-400 transition-colors"
                        title="Mostrar/Ocultar API Key"
                      >
                        <Eye size={16} />
                      </button>
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          handleShowAPIKeyWarning(project.id);
                        }}
                        className="text-[10px] font-bold text-blue-500 hover:text-blue-400 transition-colors"
                      >
                        <Copy size={16} />
                      </button>
                    </div>
                  </div>

                  {/* Botões de Ação */}
                  <div className="grid grid-cols-2 gap-3">
                    <button 
                      onClick={() => navigate(`/dashboard/${project.id}`)}
                      className="w-full bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg font-semibold text-sm transition-colors flex items-center justify-center gap-2"
                    >
                      <LayoutGrid size={16} /> Dashboard
                    </button>
                    <button 
                      onClick={() => navigate(`/apm/${project.id}`)}
                      className="w-full bg-purple-600 hover:bg-purple-700 px-4 py-2 rounded-lg font-semibold text-sm transition-colors flex items-center justify-center gap-2"
                    >
                      📊 APM
                    </button>
                        <button 
                      onClick={() => navigate(`/rum/${project.id}`)}
                      className="w-full bg-purple-600 hover:bg-purple-700 px-4 py-2 rounded-lg font-semibold text-sm transition-colors flex items-center justify-center gap-2"
                    >
                      📊 RUM
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Modal de Aviso de Segurança */}
            {warningProjectId && (
              <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                <div className="bg-slate-900 border border-slate-700 rounded-xl max-w-md w-full p-6 shadow-2xl">
                  <div className="flex items-center gap-3 mb-4">
                    <AlertTriangle size={24} className="text-amber-500" />
                    <h2 className="text-xl font-bold text-white">Aviso de Segurança</h2>
                    <button
                      onClick={() => setWarningProjectId(null)}
                      className="ml-auto text-slate-400 hover:text-white transition-colors"
                    >
                      <X size={20} />
                    </button>
                  </div>
                  
                  <div className="space-y-4">
                    <p className="text-slate-300 text-sm">
                      🔒 Sua <strong>API Key</strong> é como uma senha de projeto. Nunca a compartilhe com ninguém!
                    </p>
                    
                    <div className="bg-slate-800 border border-slate-700 rounded-lg p-3 space-y-2 text-xs text-slate-300">
                      <p>✅ Guarde em um lugar seguro:</p>
                      <ul className="list-disc list-inside space-y-1 ml-2">
                        <li>Gerenciador de senhas (Bitwarden, 1Password)</li>
                        <li>Variáveis de ambiente (.env)</li>
                        <li>Cofre do seu time</li>
                      </ul>
                    </div>

                    <p className="text-sm text-amber-400 font-semibold">
                      ⚠️ Nunca commite a API Key no Git!
                    </p>

                    <div className="flex gap-3 pt-4">
                      <button
                        onClick={() => setWarningProjectId(null)}
                        className="flex-1 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg font-semibold transition-colors"
                      >
                        Cancelar
                      </button>
                      <button
                        onClick={() => handleConfirmAndCopy(
                          projects.find(p => p.id === warningProjectId)?.apiKey || '',
                          warningProjectId
                        )}
                        className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition-colors flex items-center justify-center gap-2"
                      >
                        <Copy size={16} /> Copiar Chave
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}

export default Projects;