import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Layers, Lock, ArrowLeft } from "lucide-react";

const ResetPassword = () => {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (password.length < 6) {
      setError("A senha deve ter pelo menos 6 caracteres.");
      return;
    }

    if (password !== confirmPassword) {
      setError("As senhas não coincidem.");
      return;
    }

    setLoading(true);

    // Simular o reset de senha na API
    setTimeout(() => {
      setSuccess(true);
      setLoading(false);
      // Redirecionar para o login após 3 segundos
      setTimeout(() => navigate("/"), 3000);
    }, 1500);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-bg relative overflow-hidden text-text font-inter p-4">
      {/* Background glow effect */}
      <div className="fixed top-[-10%] right-[-10%] w-150 h-150 bg-primary rounded-full blur-[180px] pointer-events-none opacity-10 z-0" />
      <div className="fixed bottom-[-10%] left-[-10%] w-150 h-150 bg-primary rounded-full blur-[180px] pointer-events-none opacity-5 z-0" />

      <div className="w-full max-w-md p-8 bg-card border border-border rounded-3xl shadow-2xl relative z-10">
        <div className="flex flex-col items-center mb-8">
          <div className="bg-primary p-4 rounded-2xl mb-4 shadow-xl shadow-primary/30">
            <Layers size={32} className="text-white" />
          </div>
          <h1 className="text-3xl font-bold tracking-tighter text-text">
            SPECTRUM
          </h1>
          <h2 className="text-xl my-3 font-semibold text-textDim">
            Redefinir Senha
          </h2>
          <p className="text-textDim text-sm mt-1.5 text-center">
            Defina a sua nova senha de acesso para a plataforma
          </p>
        </div>

        {success ? (
          <div className="bg-emerald-500/10 border border-emerald-500/20 p-5 rounded-2xl text-center space-y-2">
            <p className="text-emerald-400 font-bold">
              Senha alterada com sucesso!
            </p>
            <p className="text-textDim text-xs">
              Sua senha foi redefinida. Redirecionando para a tela de login...
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold text-textDim uppercase tracking-wider mb-2">
                Nova Senha
              </label>
              <div className="relative">
                <Lock
                  className="absolute left-4 top-3.5 text-textDim"
                  size={18}
                />
                <input
                  type="password"
                  className="w-full px-4 py-3 pl-12 bg-bg border border-border rounded-xl text-text placeholder-textDim focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-textDim uppercase tracking-wider mb-2">
                Confirmar Nova Senha
              </label>
              <div className="relative">
                <Lock
                  className="absolute left-4 top-3.5 text-textDim"
                  size={18}
                />
                <input
                  type="password"
                  className="w-full px-4 py-3 pl-12 bg-bg border border-border rounded-xl text-text placeholder-textDim focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>

            {error && (
              <p className="text-red-500 text-sm text-center bg-red-500/10 py-2.5 rounded-xl border border-red-500/20">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-primary hover:bg-primary/95 text-white font-bold rounded-xl transition-all shadow-lg shadow-primary/20 transform active:scale-[0.98] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Redefinindo..." : "Redefinir Senha"}
            </button>

            <div className="text-center mt-6">
              <Link
                to="/"
                className="inline-flex items-center justify-center gap-2 text-textDim hover:text-text text-sm transition-colors"
              >
                <ArrowLeft size={16} /> Voltar para o login
              </Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default ResetPassword;
