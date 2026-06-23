import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import axios from "axios";
import { Layers } from "lucide-react";
import { Link } from "react-router-dom";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const { login } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await axios.post("http://localhost:3001/login", {
        email,
        password,
      });
      login(response.data.token, response.data.user);
    } catch (err: any) {
      setError(err.response?.data?.error || "Erro ao fazer login");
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
            Entre na sua plataforma de monitoramento
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-semibold text-textDim uppercase tracking-wider mb-2">
              E-mail
            </label>
            <input
              type="email"
              className="w-full px-4 py-3 bg-bg border border-border rounded-xl text-text placeholder-textDim focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="seu@email.com"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-textDim uppercase tracking-wider mb-2">
              Senha
            </label>
            <input
              type="password"
              className="w-full px-4 py-3 bg-bg border border-border rounded-xl text-text placeholder-textDim focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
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
            Acessar Plataforma
          </button>
          <p className="text-center text-textDim text-sm mt-6">
            Não tem uma conta?{" "}
            <Link to="/register" className="text-primary hover:underline font-semibold ml-1">
              Cadastre-se agora
            </Link>
          </p>
          <p className="text-center mt-2">
            <Link to="/forgot-password" className="text-primary hover:underline font-semibold text-sm">
              Esqueceu a senha?
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
};

export default Login;