import { Router, Request, Response } from 'express';
import { ProdutoService } from '../../application/services/produto.service';
import { authMiddleware } from '../middlewares/auth.middleware';

const router = Router();
const produtoService = new ProdutoService();

// Cardápio de uma unidade
router.get('/', authMiddleware, async (req: Request, res: Response) => {
  try {
    const { unidadeId } = req.query;    

    // Validar se unidadeId foi informado
    if (!unidadeId) {
      return res.status(400).json({
        error: 'VALIDACAO',
        message: 'O parâmetro unidadeId é obrigatório.',
        timestamp: new Date().toISOString(),
        path: '/produtos'
      });
    }

    // Buscar os produtos da unidade
    const produtos = await produtoService.listarPorUnidade(Number(unidadeId));

    res.json({
      data: produtos,
      total: produtos.length,
      unidadeId: Number(unidadeId)
    });
  } catch (error: any) {
    res.status(500).json({
      error: 'ERRO_INTERNO',
      message: 'Erro ao listar produtos.',
      timestamp: new Date().toISOString(),
      path: '/produtos'
    });
  }
});

export default router;