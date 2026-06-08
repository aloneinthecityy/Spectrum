import "dotenv/config";
import express from "express";
// import { init, logger, middleware } from "../../../SDKs/sdk-node/src/index";
import { init, logger, middleware } from "spectrum-node-sdk";
import process from "process";

const app = express();

//1. inicializando o Spectrum
init({
  serviceName: process.env.ServiceName || 'spectrum-app', // nome do serviço ou aplicação que está enviando os logs
  apiKey: process.env.ApiKey || "", // apiKey de um projeto na conta do ADMIN
});

app.use(middleware());

app.get("/", (req, res) => {
  res.send("Home do Site!");
});

app.get('/produtos', (req, res) => {
  setTimeout(() => {
    const duration = 200;
    // Registrar latência
    simulateRequest('/produtos', 'GET', duration, 200);
    // Registrar erro também
    logger.error("Erro ao buscar produtos - conexão instável", {
      type: "http-error",
      route: '/produtos',
      statusCode: 500,
      durationMs: duration
    });
    res.json([{ id: 1, nome: 'Notebook' }]);
  }, 200);
});

app.get('/users/:id', (req, res) => {
  setTimeout(() => {
    const duration = 150;
    // Registrar latência
    simulateRequest(`/users/${req.params.id}`, 'GET', duration, 200);
    // Registrar erro também
    logger.error("Falha ao recuperar dados do usuário", {
      type: "database-error",
      userId: req.params.id,
      durationMs: duration,
      error: "Connection timeout"
    });
    res.json({ id: req.params.id, name: 'João Silva' });
  }, 150);
});

app.post('/checkout', (req, res) => {
  setTimeout(() => {
    const duration = 300;
    // Registrar latência
    simulateRequest('/checkout', 'POST', duration, 200);
    // Registrar aviso/erro também
    logger.warn("Checkout com latência alta detectada", {
      type: "performance-warning",
      route: '/checkout',
      durationMs: duration,
      threshold: 250
    });
    res.json({ success: true, orderId: '123456' });
  }, 300);
});

app.get('/api/data', (req, res) => {
  setTimeout(() => {
    res.json({ data: 'some data' });
  }, 100);
});


console.log("🚀 Iniciando testes de latência...\n");

// Função auxiliar para simular requisições apenas com latência
const simulateRequest = (route: string, method: string, durationMs: number, statusCode: number = 200) => {
  logger.info(`Metrica de Performance: ${method} ${route}`, {
    type: "http-metric",
    method,
    route,
    statusCode,
    durationMs,
    ip: "127.0.0.1"
  });
};

// Função para simular requisições com LATÊNCIA + ERRO
const simulateRequestWithError = (route: string, method: string, durationMs: number, errorMsg: string, errorType: string) => {
  // Registrar latência
  logger.info(`Metrica de Performance: ${method} ${route}`, {
    type: "http-metric",
    method,
    route,
    statusCode: 500,
    durationMs,
    ip: "127.0.0.1"
  });
  // Registrar erro
  logger.error(errorMsg, {
    type: errorType,
    route,
    durationMs,
    method
  });
};

// Testes de latência
const runLatencyTests = async () => {
  console.log("Teste 1: GET /api/data (Apenas latência)");
  simulateRequest('/api/data', 'GET', 450, 200);
  simulateRequest('/api/data', 'GET', 460, 200);
  simulateRequest('/api/data', 'GET', 255, 200);

  console.log("Teste 2: GET /produtos (Latência + Erro)");
  simulateRequestWithError('/produtos', 'GET', 560, "Erro ao buscar produtos - timeout", "database-timeout");
  simulateRequestWithError('/produtos', 'GET', 375, "Erro ao buscar produtos - conexão recusada", "connection-refused");
  simulateRequestWithError('/produtos', 'GET', 2270, "Erro ao buscar produtos - servidor indisponível", "server-unavailable");

  console.log("Teste 3: GET /users/:id (Latência + Erro)");
  simulateRequestWithError('/users/123', 'GET', 2020, "Erro ao buscar usuário - cache miss", "cache-miss");
  simulateRequestWithError('/users/456', 'GET', 2101, "Erro ao buscar usuário - timeout", "database-timeout");
  simulateRequestWithError('/users/789', 'GET', 2055, "Erro ao buscar usuário - não encontrado", "not-found");

  console.log("Teste 4: POST /checkout (Latência + Erro)");
  simulateRequestWithError('/checkout', 'POST', 3160, "Erro no checkout - processamento falhou", "payment-failed");
  simulateRequestWithError('/checkout', 'POST', 3755, "Erro no checkout - timeout no gateway", "gateway-timeout");
  simulateRequestWithError('/checkout', 'POST', 3370, "Erro no checkout - inventário indisponível", "inventory-error");

  console.log("Teste 5: Mais trafego simulado (Misto)");
  for (let i = 0; i < 5; i++) {
    simulateRequest('/api/data', 'GET', 1470 + Math.random() * 30, 200);
    simulateRequestWithError('/produtos', 'GET', 2540 + Math.random() * 50, "Erro em produtos", "api-error");
    simulateRequestWithError('/users/1', 'GET', 2600 + Math.random() * 40, "Erro em users", "api-error");
  }

  console.log("\nTodos os testes completados!");
};

runLatencyTests();

// Iniciar servidor
const PORT = 4000;
app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});

//simulando um erro de servidor
// setTimeout(() => {
//   console.log("� Simulando um erro de servidor...");
//   logger.error("Erro simulado no servidor");
// }, 5000);

//simulando um erro de cliente
// setTimeout(() => {
//   console.log("� Simulando um erro de cliente...");
//   logger.warn("Erro simulado no cliente");
// }, 7000);

// Simulando um erro que será capturado no console do navegador
// setTimeout(() => {
//   console.log("� Simulando um erro no navegador...");
//   throw new Error("Erro simulado no navegador para teste!");
// }, 5000);

// Gerando logs de telemetria
setInterval(() => {
  logger.info("Log de telemetria gerado", {
    type: "browser-telemetry",
    url: "http://localhost:4000",
    loadTime: Math.random() * 3000 // Simulando tempo de carregamento
  });
}, 5000);
