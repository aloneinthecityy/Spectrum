import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import axios from "axios";
import { Activity } from "lucide-react";
import { Link } from "react-router-dom";

const Login = () => {
  // console.log(variavelInexistente.corpo);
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
    <div className="min-h-screen flex items-center justify-center bg-slate-950">
      <div className="w-full max-w-md p-8 bg-slate-900 rounded-2xl border border-slate-800">
        <div className="flex flex-col items-center mb-8">
          <div className="bg-blue-600 p-3 rounded-xl mb-4">
            <Activity size={32} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold italic tracking-tighter text-white">
            SPECTRUM
          </h1>
          <p className="text-slate-400 text-sm">
            Entre na sua plataforma de monitoramento
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1">
              E-mail
            </label>
            <input
              type="email"
              className="w-full p-3 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="seu@email.com"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1">
              Senha
            </label>
            <input
              type="password"
              className="w-full p-3 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>
          {error && <p className="text-red-500 text-sm text-center">{error}</p>}
          <button
            type="submit"
            className="w-full p-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg transition-colors"
          >
            Acessar Plataforma
          </button>
          <p className="text-center text-slate-500 text-sm mt-6">
            Não tem uma conta?{" "}
            <Link to="/register" className="text-blue-500 hover:underline">
              Cadastre-se agora
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}

export default Login;