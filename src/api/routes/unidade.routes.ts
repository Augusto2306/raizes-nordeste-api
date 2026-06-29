import { Router, Request, Response } from 'express';
import { UnidadeService } from '../../application/services/unidade.service';
import { authMiddleware } from '../middlewares/auth.middleware';

const router = Router();
const unidadeService = new UnidadeService();

// Listar todas as unidades ativas da rede
router.get('/', authMiddleware, async (req: Request, res: Response) => {
  try {
    const unidades = await unidadeService.listarTodas();
    res.json({
      data: unidades,
      total: unidades.length
    });
  } catch (error: any) {
    res.status(500).json({
      error: 'ERRO_INTERNO',
      message: 'Erro ao listar unidades.',
      timestamp: new Date().toISOString(),
      path: '/unidades'
    });
  }
});

export default router;