import { Request, Response, NextFunction } from 'express';

export function roleMiddleware(...perfisPermitidos: string[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    // Verificar se o usuário foi autenticado
    if (!req.usuario) {
      return res.status(401).json({
        error: 'NAO_AUTENTICADO',
        message: 'Usuário não autenticado.',
        timestamp: new Date().toISOString(),
        path: req.path
      });
    }
    // Verificar se o perfil do usuário está na lista de permitidos
    if (!perfisPermitidos.includes(req.usuario.perfil)) {
      return res.status(403).json({
        error: 'ACESSO_NEGADO',
        message: 'Você não tem permissão para acessar este recurso.',
        timestamp: new Date().toISOString(),
        path: req.path
      });
    }

    return next();
  };
}