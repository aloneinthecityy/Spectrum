// Importa funções e hooks do React e do React Router DOM
import { createContext, useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

// Define a interface do contexto de autenticação, especificando os tipos das propriedades e métodos
interface AuthContextType {
    token: string | null; // Token de autenticação (ou null se não estiver autenticado)
    user: any | null; // Dados do usuário autenticado (ou null se não estiver autenticado)
    login: (token: string, user: any) => void; // Função para realizar login
    logout: () => void; // Função para realizar logout
    isAuthenticated: boolean; // Indica se o usuário está autenticado
}

// Cria o contexto de autenticação com um valor inicial vazio (null!)
const AuthContext = createContext<AuthContextType>(null!);

// Define o provedor do contexto de autenticação
export function AuthProvider({ children }: { children: React.ReactNode }) {
    // Estado para armazenar o token de autenticação, inicializado com o valor do localStorage
    const [token, setToken] = useState<string | null>(localStorage.getItem('@Spectrum:token'));
    // Estado para armazenar os dados do usuário, inicializado com o valor do localStorage
    const [user, setUser] = useState<any | null>(JSON.parse(localStorage.getItem('@Spectrum:user') || 'null'));
    // Hook para navegação entre páginas
    const navigate = useNavigate();

    // Função para realizar login, recebendo o token e os dados do usuário
    const login = (token: string, user: any) => {
        setToken(token); // Atualiza o estado do token
        setUser(user); // Atualiza o estado do usuário
        localStorage.setItem('@Spectrum:token', token); // Salva o token no localStorage
        localStorage.setItem('@Spectrum:user', JSON.stringify(user)); // Salva os dados do usuário no localStorage
        navigate('/projects'); // Redireciona para a página de projetos após o login
    };

    // Função para realizar logout
    const logout = () => {
        setToken(null); // Reseta o estado do token
        setUser(null); // Reseta o estado do usuário
        localStorage.removeItem('@Spectrum:token'); // Remove o token do localStorage
        localStorage.removeItem('@Spectrum:user'); // Remove os dados do usuário do localStorage
        navigate('/'); // Redireciona para a página inicial após o logout
    };

    // Retorna o provedor do contexto, passando os valores e funções para os componentes filhos
    return (
        <AuthContext.Provider value={{ token, user, login, logout, isAuthenticated: !!token }}>
            {children} {/* Renderiza os componentes filhos */}
        </AuthContext.Provider>
    );
}

// Hook personalizado para acessar o contexto de autenticação
export const useAuth = () => useContext(AuthContext);