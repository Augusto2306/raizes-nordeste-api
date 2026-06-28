import express from 'express';
import authRoutes from './api/routes/auth.routes';
import { authMiddleware } from './api/middlewares/auth.middleware';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Rota pública de teste
app.get('/', (req, res) => {
  res.json({ mensagem: 'API Raízes do Nordeste rodando!' });
});

// Rotas de autenticação
app.use('/auth', authRoutes);

// Rotas de autenticação
app.get('/perfil', authMiddleware, (req, res) => {
  res.json({ mensagem: 'Acesso autorizado!', usuario: req.usuario });
});

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});