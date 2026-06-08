import type { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET!;
if (!JWT_SECRET) throw new Error("JWT_SECRET não definido no .env");

// Vamos definir um tipo para estender o Request do Express
export interface AuthRequest extends Request {
  userId?: string;
}

export const authMiddleware = (req: AuthRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({ error: 'Token não fornecido' });
  }

  const parts = authHeader.split(' ');
  
  if (parts.length !== 2) {
    return res.status(401).json({ error: 'Erro no token' });
  }

  const [scheme, token] = parts;

  if (!/^Bearer$/i.test(scheme)) {
    return res.status(401).json({ error: 'Token malformatado' });
  }

  try {
    const decoded = jwt.verify(token as string, JWT_SECRET) as { userId: string };
    
    // ATENÇÃO: Verificamos se o decode funcionou
    if (!decoded.userId) {
      return res.status(401).json({ error: 'Token inválido' });
    }

    req.userId = decoded.userId;
    return next(); // Passa para a próxima função
  } catch (err) {
    return res.status(401).json({ error: 'Token expirado ou inválido' });
  }
};