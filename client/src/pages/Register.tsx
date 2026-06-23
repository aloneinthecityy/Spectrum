import { useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";
import { Layers, User, Mail, Lock } from "lucide-react";

const Register = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      await axios.post("http://localhost:3001/register", {
        name,
        email,
        password,
      });
      setSuccess(true);
      setTimeout(() => navigate("/"), 3000); // Redireciona para o login após 3s
    } catch (err: any) {
      if (err.response?.data?.error === "E-mail já está em uso") {
        setError("Este e-mail já está em uso. Tente outro.");
      } else {
        setError(err.response?.data?.error || "Erro ao criar conta. Tente novamente.");
      }
    }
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
          <p className="text-textDim text-sm mt-1.5 text-center">
            Crie sua conta e comece a monitorar
          </p>
        </div>

        {success ? (
          <div className="bg-emerald-500/10 border border-emerald-500/20 p-5 rounded-2xl text-center space-y-2">
            <p className="text-emerald-400 font-bold">
              Conta criada com sucesso!
            </p>
            <p className="text-textDim text-xs">
              Redirecionando para a tela de login...
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold text-textDim uppercase tracking-wider mb-2">
                Nome Completo
              </label>
              <div className="relative">
                <User
                  className="absolute left-4 top-3.5 text-textDim"
                  size={18}
                />
                <input
                  type="text"
                  className="w-full px-4 py-3 pl-12 bg-bg border border-border rounded-xl text-text placeholder-textDim focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Maria Silva"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-textDim uppercase tracking-wider mb-2">
                E-mail Profissional
              </label>
              <div className="relative">
                <Mail
                  className="absolute left-4 top-3.5 text-textDim"
                  size={18}
                />
                <input
                  type="email"
                  className="w-full px-4 py-3 pl-12 bg-bg border border-border rounded-xl text-text placeholder-textDim focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="seu@email.com"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-textDim uppercase tracking-wider mb-2">
                Senha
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

            {error && (
              <p className="text-red-500 text-sm text-center bg-red-500/10 py-2.5 rounded-xl border border-red-500/20">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="w-full py-3.5 bg-primary hover:bg-primary/95 text-white font-bold rounded-xl transition-all shadow-lg shadow-primary/20 transform active:scale-[0.98] cursor-pointer"
            >
              Criar Conta
            </button>

            <p className="text-center text-textDim text-sm mt-6">
              Já tem uma conta?{" "}
              <Link to="/" className="text-primary hover:underline font-semibold ml-1">
                Entre aqui
              </Link>
            </p>
          </form>
        )}
      </div>
    </div>
  );
};

export default Register;