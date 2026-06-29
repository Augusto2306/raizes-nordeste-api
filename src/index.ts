import express from 'express';
import swaggerUi from 'swagger-ui-express';
import { swaggerDocument } from './swagger';
import authRoutes from './api/routes/auth.routes';
import unidadeRoutes from './api/routes/unidade.routes';
import produtoRoutes from './api/routes/produto.routes';
import pedidoRoutes from './api/routes/pedido.routes';
import pagamentoRoutes from './api/routes/pagamento.routes';
import fidelidadeRoutes from './api/routes/fidelidade.routes';
import estoqueRoutes from './api/routes/estoque.routes';
import { authMiddleware } from './api/middlewares/auth.middleware';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Documentação Swagger
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// Rota pública de teste
app.get('/', (req, res) => {
  res.json({ mensagem: 'API Raízes do Nordeste rodando!' });
});

// Rotas de autenticação
app.use('/auth', authRoutes);
app.use('/unidades', unidadeRoutes);
app.use('/produtos', produtoRoutes);
app.use('/pedidos', pedidoRoutes);
app.use('/pagamentos', pagamentoRoutes);
app.use('/fidelidade', fidelidadeRoutes);
app.use('/estoque', estoqueRoutes);

// Rotas de autenticação
app.get('/perfil', authMiddleware, (req, res) => {
  res.json({ mensagem: 'Acesso autorizado!', usuario: req.usuario });
});

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
  console.log(`Swagger disponível em http://localhost:${PORT}/api-docs`);
});