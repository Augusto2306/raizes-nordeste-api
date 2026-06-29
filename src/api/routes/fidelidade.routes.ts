import { Router, Request, Response } from 'express';
import { FidelidadeService } from '../../application/services/fidelidade.service';
import { authMiddleware } from '../middlewares/auth.middleware';

const router = Router();
const fidelidadeService = new FidelidadeService();

router.get('/saldo', authMiddleware, async (req: Request, res: Response) => {
  try {
    const saldo = await fidelidadeService.consultarSaldo(req.usuario!.id);
    res.json(saldo);
  } catch (error: any) {
    const status = error.status || 500;
    res.status(status).json({
      error: error.codigo || 'ERRO_INTERNO',
      message: error.mensagem || error.message || 'Erro ao consultar saldo.',
      timestamp: new Date().toISOString(),
      path: '/fidelidade/saldo'
    });
  }
});

export default router;