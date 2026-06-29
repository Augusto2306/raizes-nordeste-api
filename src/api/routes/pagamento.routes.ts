import { Router, Request, Response } from 'express';
import { PagamentoService } from '../../application/services/pagamento.service';

const router = Router();
const pagamentoService = new PagamentoService();

router.post('/webhook', async (req: Request, res: Response) => {
  try {
    const { pedidoId, gatewayId, status } = req.body;

    if (!pedidoId || !status) {
      return res.status(400).json({
        error: 'VALIDACAO',
        message: 'Os campos pedidoId e status são obrigatórios.',
        timestamp: new Date().toISOString(),
        path: '/pagamentos/webhook'
      });
    }

    if (status !== 'APROVADO' && status !== 'RECUSADO') {
      return res.status(400).json({
        error: 'VALIDACAO',
        message: 'O status deve ser APROVADO ou RECUSADO.',
        timestamp: new Date().toISOString(),
        path: '/pagamentos/webhook'
      });
    }

    const resultado = await pagamentoService.processarWebhook(
      pedidoId,
      gatewayId || `GW-${Date.now()}`,    
      status
    );

    res.json(resultado);
  } catch (error: any) {
    const status = error.status || 500;
    res.status(status).json({
      error: error.codigo || 'ERRO_INTERNO',
      message: error.mensagem || error.message || 'Erro ao processar webhook.',
      timestamp: new Date().toISOString(),
      path: '/pagamentos/webhook'
    });
  }
});

export default router;