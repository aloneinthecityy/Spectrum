import { useState } from "react";
import { Link } from "react-router-dom";
import { Layers, Mail, ArrowLeft } from "lucide-react";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    // Simular o envio do link de recuperação
    setTimeout(() => {
      setSuccess(true);
      setLoading(false);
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
            Recuperar Senha
          </h2>
          <p className="text-textDim text-sm mt-1.5 text-center">
            Insira o seu e-mail para receber as instruções de recuperação
          </p>
        </div>

        {success ? (
          <div className="space-y-6 text-center">
            <div className="bg-emerald-500/10 border border-emerald-500/20 p-5 rounded-2xl space-y-2">
              <p className="text-emerald-400 font-bold">
                E-mail enviado com sucesso!
              </p>
              <p className="text-textDim text-xs">
                Enviamos as instruções de recuperação de senha para <strong>{email}</strong>.
              </p>
            </div>
            <Link
              to="/"
              className="inline-flex items-center justify-center gap-2 text-primary hover:underline font-semibold"
            >
              <ArrowLeft size={16} /> Voltar para o login
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold text-textDim uppercase tracking-wider mb-2">
                E-mail Cadastrado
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

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-primary hover:bg-primary/95 text-white font-bold rounded-xl transition-all shadow-lg shadow-primary/20 transform active:scale-[0.98] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Enviando..." : "Enviar link de redefinição"}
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

export default ForgotPassword;
