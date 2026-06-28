import { Router, Request, Response } from 'express';
import { AuthService } from '../../application/services/auth.service';

const router = Router();
const authService = new AuthService();

// Autenticar o usuário
router.post('/login', async (req: Request, res: Response) => {
  try {
    const { email, senha } = req.body;
    const resultado = await authService.login(email, senha);
    res.json(resultado);
  } catch (error: any) {
    res.status(401).json({
      error: 'CREDENCIAIS_INVALIDAS',
      message: error.message,
      timestamp: new Date().toISOString(),
      path: '/auth/login'
    });
  }
});

export default router;