import "dotenv/config";
import express from "express";
import cors from "cors";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { nanoid } from "nanoid";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import { authMiddleware } from "./middleware/auth.js";
import process from "process";

const app = express();
const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) throw new Error("JWT_SECRET não definido no .env");
// Configuração do Driver do Prisma 7
const connectionString = `${process.env.DATABASE_URL}`;
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

app.use(cors());
app.use(express.json());

// --- ROTAS DE AUTENTICAÇÃO ---
app.post("/register", async (req, res) => {
  try {
    const { email, password, name } = req.body;

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ error: "E-mail já está em uso" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: { email, password: hashedPassword, name },
    });

    res.status(201).json({ message: "Usuário criado!", userId: user.id });
  } catch (err: any) {
    // ESTA LINHA É A MAIS IMPORTANTE:
    console.error("❌ ERRO REAL NO REGISTER:", err);

    // Retorna o erro real para o Postman para a gente ver:
    res.status(400).json({
      error: "Erro interno",
      message: err.message,
      prismaCode: err.code,
    });
  }
});

app.post("/login", async (req, res) => {
  const { email, password } = req.body;
  const user = await prisma.user.findUnique({ where: { email } });

  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ error: "Credenciais inválidas" });
  }

  const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: "7d" });
  res.json({
    token,
    user: { id: user.id, email: user.email, name: user.name },
  });
});

// --- ROTAS DE PROJETOS (PROTEGIDAS) ---
app.post("/projects", authMiddleware, async (req: any, res: any) => {
  const { name } = req.body;

  // Log para depuração (vai aparecer no seu terminal)
  console.log("👤 Tentando criar projeto para o UserID:", req.userId);

  try {
    if (!req.userId) {
      return res.status(401).json({ error: "Usuário não identificado" });
    }

    const project = await prisma.project.create({
      data: {
        name,
        userId: req.userId,
        apiKey: nanoid(64), // Gera API Key com 32 caracteres (complexa e segura)
      },
    });
    res.status(201).json(project);
  } catch (err: any) {
    console.error("❌ Erro ao criar projeto:", err.message);
    res.status(500).json({ error: "Erro ao criar projeto" });
  }
});

app.get("/projects", authMiddleware, async (req: any, res: any) => {
  try {
    const projects = await prisma.project.findMany({
      where: { userId: req.userId },
    });
    res.json(projects);
  } catch (err) {
    res.status(500).json({ error: "Erro ao buscar projetos" });
  }
});

app.get("/projects/:id", authMiddleware, async (req: any, res: any) => {
  try {
    const { id } = req.params;
    
    const project = await prisma.project.findUnique({
      where: { id },
    });

    // Verificar se o projeto pertence ao usuário autenticado
    if (!project || project.userId !== req.userId) {
      return res.status(404).json({ error: "Projeto não encontrado" });
    }

    res.json(project);
  } catch (err) {
    res.status(500).json({ error: "Erro ao buscar projeto" });
  }
});

// --- ROTA DE LOGS DO DASHBOARD (FILTRADA POR PROJETO) ---
app.get("/logs/:projectId", authMiddleware, async (req: any, res: any) => {
  try {
    const { projectId } = req.params;

    const logs = await prisma.log.findMany({
      where: {
        projectId: projectId,
      },
      orderBy: {
        timestamp: "desc",
      },
    });

    res.json(logs);
  } catch (error) {
    console.error("Erro ao buscar logs:", error);
    res.status(500).json({ error: "Erro interno" });
  }
});

// -- ROTA DE INGESTÃO (PROTEGIDA APENAS POR API KEY) ---
app.post("/ingest", async (req, res) => {
  try {
    const apiKey = req.headers["x-api-key"] as string;

    if (!apiKey) {
      return res.status(401).json({ error: "API Key ausente no cabeçalho." });
    }

    // Buscamos o projeto apenas pela apiKey (ela é @unique no schema)
    // Se a chave existir, o projeto é válido e sabemos a quem ele pertence
    const project = await prisma.project.findUnique({
      where: { apiKey },
      include: { user: true } // Opcional: traz os dados do dono do projeto se precisar
    });

    if (!project) {
      console.log("❌ Tentativa de ingestão com API Key inválida:", apiKey);
      return res.status(401).json({
        error: "API Key inválida.",
      });
    }

    const { level, message, serviceName, metadata } = req.body;
    
    // Salva o log vinculado ao projeto encontrado
    const newLog = await prisma.log.create({
      data: { 
        level, 
        message, 
        serviceName, 
        metadata, 
        projectId: project.id 
      },
    });

    console.log(`📡 [${level.toUpperCase()}] Recebido de: ${serviceName} (Projeto: ${project.name})`);

    res.status(201).json(newLog);
  } catch (error) {
    console.error("Erro na ingestão:", error);
    res.status(500).json({ error: "Erro interno ao processar log" });
  }
});

app.listen(3001, () => console.log(`👻 Spectrum API (Full Mode) rodando!`));
