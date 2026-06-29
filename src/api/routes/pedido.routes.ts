import { Router, Request, Response } from 'express';
import { PedidoService } from '../../application/services/pedido.service';
import { authMiddleware } from '../middlewares/auth.middleware';

const router = Router();
const pedidoService = new PedidoService();

// Cria um novo pedido
router.post('/', authMiddleware, async (req: Request, res: Response) => {
  try {
    const { unidadeId, canalPedido, itens, formaPagamento, utilizarPontos, pontosResgate } = req.body;

    // Validar se canalPedido foi informado
    if (!canalPedido) {
      return res.status(422).json({
        error: 'VALIDACAO',
        message: 'O campo canalPedido é obrigatório.',
        details: [
          { field: 'canalPedido', issue: 'Deve ser: APP, TOTEM, BALCAO, PICKUP ou WEB' }
        ],
        timestamp: new Date().toISOString(),
        path: '/pedidos'
      });
    }

    const pedido = await pedidoService.criar({
      unidadeId,
      clienteId: req.usuario!.id,        
      canalPedido,
      itens,
      formaPagamento: formaPagamento || 'PIX',
      utilizarPontos: utilizarPontos || false,
      pontosResgate: pontosResgate || 0
    });

    res.status(201).json(pedido);         
  } catch (error: any) {
    // Se o erro não tem status erro 500 genérico
    const status = error.status || 500;
    res.status(status).json({
      error: error.codigo || 'ERRO_INTERNO',
      message: error.mensagem || error.message || 'Erro ao criar pedido.',
      details: error.detalhes || [],
      timestamp: new Date().toISOString(),
      path: '/pedidos'
    });
  }
});

// Atualizar o status do pedido (cozinha/gerente)
router.patch('/:id/status', authMiddleware, async (req: Request, res: Response) => {
  try {
    const pedidoId = Number(req.params.id);
    const { novoStatus } = req.body;

    if (!novoStatus) {
      return res.status(400).json({
        error: 'VALIDACAO',
        message: 'O campo novoStatus é obrigatório.',
        timestamp: new Date().toISOString(),
        path: `/pedidos/${pedidoId}/status`
      });
    }

    const resultado = await pedidoService.atualizarStatus(pedidoId, novoStatus);

    res.json(resultado);
  } catch (error: any) {
    const status = error.status || 500;
    res.status(status).json({
      error: error.codigo || 'ERRO_INTERNO',
      message: error.mensagem || error.message || 'Erro ao atualizar status.',
      timestamp: new Date().toISOString(),
      path: `/pedidos/${req.params.id}/status`
    });
  }
});

// Listar pedidos com filtros opcionais
router.get('/', authMiddleware, async (req: Request, res: Response) => {
  try {
    const { canalPedido, status, unidadeId } = req.query;

    const pedidos = await pedidoService.listar({
      canalPedido: canalPedido as string,
      status: status as string,
      unidadeId: unidadeId ? Number(unidadeId) : undefined
    });

    res.json({
      data: pedidos,
      total: pedidos.length,
      filtros: { canalPedido, status, unidadeId }
    });
  } catch (error: any) {
    res.status(500).json({
      error: 'ERRO_INTERNO',
      message: error.message || 'Erro ao listar pedidos.',
      timestamp: new Date().toISOString(),
      path: '/pedidos'
    });
  }
});

export default router;