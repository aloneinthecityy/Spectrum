import { useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";
import { Activity, User, Mail, Lock } from "lucide-react";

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
      // Verifica se o erro é de e-mail já existente
      if (err.response?.data?.error === "E-mail já está em uso") {
        setError("Este e-mail já está em uso. Tente outro.");
      } else {
        setError(err.response?.data?.error || "Erro ao criar conta. Tente novamente.");
      }
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 p-4">
      <div className="w-full max-w-md p-8 bg-slate-900 rounded-2xl border border-slate-800 shadow-2xl">
        <div className="flex flex-col items-center mb-8">
          <div className="bg-blue-600 p-3 rounded-xl mb-4 shadow-lg shadow-blue-500/20">
            <Activity size={32} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold italic tracking-tighter text-white">
            SPECTRUM
          </h1>
          <p className="text-slate-400 text-sm">
            Crie sua conta e comece a monitorar
          </p>
        </div>

        {success ? (
          <div className="bg-green-500/10 border border-green-500/50 p-4 rounded-lg text-center">
            <p className="text-green-400 font-medium">
              Conta criada com sucesso!
            </p>
            <p className="text-green-500/70 text-xs mt-1">
              Redirecionando para o login...
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                Nome Completo
              </label>
              <div className="relative">
                <User
                  className="absolute left-3 top-3 text-slate-500"
                  size={18}
                />
                <input
                  type="text"
                  className="w-full p-3 pl-10 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Maria Silva"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                E-mail Profissional
              </label>
              <div className="relative">
                <Mail
                  className="absolute left-3 top-3 text-slate-500"
                  size={18}
                />
                <input
                  type="email"
                  className="w-full p-3 pl-10 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="seu@email.com"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                Senha
              </label>
              <div className="relative">
                <Lock
                  className="absolute left-3 top-3 text-slate-500"
                  size={18}
                />
                <input
                  type="password"
                  className="w-full p-3 pl-10 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>

            {error && (
              <p className="text-red-500 text-sm text-center bg-red-500/10 py-2 rounded border border-red-500/20">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="w-full p-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg transition-all transform active:scale-[0.98] shadow-lg shadow-blue-500/20"
            >
              Criar Conta Grátis
            </button>

            <p className="text-center text-slate-500 text-sm">
              Já tem uma conta?{" "}
              <Link to="/" className="text-blue-500 hover:underline">
                Entre aqui
              </Link>
            </p>
          </form>
        )}
      </div>
    </div>
  );
}

export default Register;