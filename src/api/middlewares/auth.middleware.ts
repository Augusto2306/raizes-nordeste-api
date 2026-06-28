import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

interface TokenPayload {
  id: number;
  perfil: string;
}

// Estender o tipo Request para incluir o usuário
declare global {
  namespace Express {
    interface Request {
      usuario?: TokenPayload;
    }
  }
}

export function authMiddleware(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({
      error: 'TOKEN_AUSENTE',
      message: 'Token de autenticação não fornecido.',
      timestamp: new Date().toISOString(),
      path: req.path
    });
  }

  const parts = authHeader.split(' ');

  if (parts.length !== 2) {
    return res.status(401).json({
      error: 'TOKEN_MALFORMATADO',
      message: 'Formato do token inválido.',
      timestamp: new Date().toISOString(),
      path: req.path
    });
  }

  const [scheme, token] = parts;

  if (!/^Bearer$/i.test(scheme)) {
    return res.status(401).json({
      error: 'TOKEN_MALFORMATADO',
      message: 'Token deve ser do tipo Bearer.',
      timestamp: new Date().toISOString(),
      path: req.path
    });
  }

  // Verificar se o token é válido
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secreta') as TokenPayload;
    req.usuario = decoded;
    return next();
  } catch (error) {
    return res.status(401).json({
      error: 'TOKEN_INVALIDO',
      message: 'Token inválido ou expirado.',
      timestamp: new Date().toISOString(),
      path: req.path
    });
  }
}