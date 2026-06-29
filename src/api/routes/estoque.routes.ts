import { Router, Request, Response } from 'express';
import { EstoqueService } from '../../application/services/estoque.service';
import { authMiddleware } from '../middlewares/auth.middleware';
import { roleMiddleware } from '../middlewares/role.middleware';

const router = Router();
const estoqueService = new EstoqueService();

// Consultar estoque da unidade
router.get('/', authMiddleware, roleMiddleware('GERENTE', 'ADMIN'), async (req: Request, res: Response) => {
  try {
    const { unidadeId } = req.query;

    if (!unidadeId) {
      return res.status(400).json({
        error: 'VALIDACAO',
        message: 'O parâmetro unidadeId é obrigatório.',
        timestamp: new Date().toISOString(),
        path: '/estoque'
      });
    }

    const resultado = await estoqueService.consultarPorUnidade(Number(unidadeId));
    res.json(resultado);
  } catch (error: any) {
    const status = error.status || 500;
    res.status(status).json({
      error: error.codigo || 'ERRO_INTERNO',
      message: error.mensagem || error.message || 'Erro ao consultar estoque.',
      timestamp: new Date().toISOString(),
      path: '/estoque'
    });
  }
});

export default router;