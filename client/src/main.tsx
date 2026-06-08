import React from "react";

// ReactDOM, que é usado para renderizar o React na DOM
import ReactDOM from "react-dom/client";

//componentes do react-router-dom para gerenciar rotas na aplicação
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Projects from "./pages/Projects";
import MonitoringAPM from "./pages/MonitoringAPM";
import MonitoringRUM from "./pages/MonitoringRUM";

// Importa o contexto de autenticação para gerenciar o estado de autenticação
import { AuthProvider } from "./context/AuthContext";

import "./index.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  // Envolve a aplicação em React.StrictMode para ajudar a identificar problemas no código
  <React.StrictMode>
    {/* Configura o roteamento da aplicação usando o BrowserRouter */}
    <BrowserRouter>
      {/* Envolve a aplicação no AuthProvider para fornecer o contexto de autenticação */}
      <AuthProvider>
        {/* Define as rotas da aplicação */}
        <Routes>
          {/* Rota para a página de Login */}
          <Route path="/" element={<Login />} />
          {/* Rota para a página de Projetos (ainda em desenvolvimento) */}
          <Route path="/register" element={<Register />} />{" "}
          {/* <--- NOVA ROTA */}
          <Route path="/projects" element={<Projects />} />
          {/* Rota para o Dashboard, que recebe um parâmetro de rota chamado projectId */}
          <Route path="/dashboard/:projectId" element={<Dashboard />} />
          {/* Rota para o MonitoringAPM, que recebe um parâmetro de rota chamado projectId */}
          <Route path="/apm/:projectId" element={<MonitoringAPM />} />
          {/* Rota para o MonitoringRUM */}
          <Route path="/rum/:projectId" element={<MonitoringRUM />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);
