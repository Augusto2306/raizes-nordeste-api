import swaggerUi from 'swagger-ui-express';

export const swaggerDocument = {
  openapi: '3.0.0',
  info: {
    title: 'API Raízes do Nordeste',
    version: '1.0.0',
    description: 'API Back-End para a rede de lanchonetes Raízes do Nordeste.\n\n**Projeto Multidisciplinar - Trilha Back-End**',
  },
  servers: [
    {
      url: 'http://localhost:3000',
      description: 'Servidor local de desenvolvimento',
    },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },
  },
  security: [
    {
      bearerAuth: [],
    },
  ],
  paths: {

    // AUTENTICAÇÃO
    '/auth/login': {
      post: {
        tags: ['Autenticação'],
        summary: 'Login do usuário',
        description: 'Autentica o usuário e retorna token JWT.',
        security: [],    
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'senha'],
                properties: {
                  email: { type: 'string', example: 'maria@email.com' },
                  senha: { type: 'string', example: 'Senha@123' },
                },
              },
            },
          },
        },
        responses: {
          '200': {
            description: 'Login realizado com sucesso',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    accessToken: { type: 'string' },
                    tokenType: { type: 'string', example: 'Bearer' },
                    expiresIn: { type: 'number', example: 3600 },
                    user: {
                      type: 'object',
                      properties: {
                        id: { type: 'number' },
                        nome: { type: 'string' },
                        email: { type: 'string' },
                        perfil: { type: 'string' },
                      },
                    },
                  },
                },
              },
            },
          },
          '401': { description: 'Credenciais inválidas' },
        },
      },
    },

    // UNIDADES
    '/unidades': {
      get: {
        tags: ['Unidades'],
        summary: 'Listar unidades',
        description: 'Retorna todas as unidades ativas da rede.',
        responses: {
          '200': { description: 'Lista de unidades' },
          '401': { description: 'Não autenticado' },
        },
      },
    },

    // PRODUTOS
    '/produtos': {
      get: {
        tags: ['Produtos'],
        summary: 'Consultar cardápio por unidade',
        description: 'Retorna os produtos disponíveis em uma unidade.',
        parameters: [
          {
            name: 'unidadeId',
            in: 'query',
            required: true,
            schema: { type: 'number' },
            description: 'ID da unidade',
          },
        ],
        responses: {
          '200': { description: 'Cardápio da unidade' },
          '400': { description: 'unidadeId ausente' },
          '401': { description: 'Não autenticado' },
        },
      },
    },

    // PEDIDOS
    '/pedidos': {
      get: {
        tags: ['Pedidos'],
        summary: 'Listar pedidos',
        description: 'Retorna pedidos com filtros opcionais por canal, status e unidade.',
        parameters: [
          { name: 'canalPedido', in: 'query', schema: { type: 'string' }, description: 'APP, TOTEM, BALCAO, PICKUP, WEB' },
          { name: 'status', in: 'query', schema: { type: 'string' }, description: 'AGUARDANDO_PAGAMENTO, PAGO, EM_PREPARO, PRONTO, ENTREGUE, CANCELADO' },
          { name: 'unidadeId', in: 'query', schema: { type: 'number' }, description: 'ID da unidade' },
        ],
        responses: {
          '200': { description: 'Lista de pedidos' },
          '401': { description: 'Não autenticado' },
        },
      },
      post: {
        tags: ['Pedidos'],
        summary: 'Criar pedido',
        description: 'Cria um novo pedido validando estoque e gerando pagamento mock.',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['unidadeId', 'canalPedido', 'itens'],
                properties: {
                  unidadeId: { type: 'number', example: 3 },
                  canalPedido: { type: 'string', example: 'APP' },
                  itens: {
                    type: 'array',
                    items: {
                      type: 'object',
                      properties: {
                        produtoId: { type: 'number' },
                        quantidade: { type: 'number' },
                      },
                    },
                  },
                  formaPagamento: { type: 'string', example: 'PIX' },
                  utilizarPontos: { type: 'boolean', example: true },
                  pontosResgate: { type: 'number', example: 200 },
                },
              },
            },
          },
        },
        responses: {
          '201': { description: 'Pedido criado' },
          '400': { description: 'Dados inválidos' },
          '401': { description: 'Não autenticado' },
          '404': { description: 'Unidade/produto não encontrado' },
          '409': { description: 'Estoque insuficiente' },
          '422': { description: 'canalPedido inválido' },
        },
      },
    },
    '/pedidos/{id}/status': {
      patch: {
        tags: ['Pedidos'],
        summary: 'Atualizar status do pedido',
        description: 'Atualiza o status do pedido seguindo o fluxo permitido.',
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'number' }, description: 'ID do pedido' },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['novoStatus'],
                properties: {
                  novoStatus: { type: 'string', example: 'EM_PREPARO' },
                },
              },
            },
          },
        },
        responses: {
          '200': { description: 'Status atualizado' },
          '400': { description: 'Transição inválida' },
          '401': { description: 'Não autenticado' },
          '404': { description: 'Pedido não encontrado' },
        },
      },
    },

    // PAGAMENTOS
    '/pagamentos/webhook': {
      post: {
        tags: ['Pagamentos'],
        summary: 'Webhook de confirmação de pagamento',
        description: 'Simula o retorno do gateway externo confirmando ou recusando o pagamento.',
        security: [],    
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['pedidoId', 'status'],
                properties: {
                  pedidoId: { type: 'number', example: 1 },
                  gatewayId: { type: 'string', example: 'GW-ABC123' },
                  status: { type: 'string', example: 'APROVADO' },
                },
              },
            },
          },
        },
        responses: {
          '200': { description: 'Pagamento processado' },
          '400': { description: 'Dados inválidos' },
          '404': { description: 'Pagamento não encontrado' },
        },
      },
    },

    // FIDELIDADE
    '/fidelidade/saldo': {
      get: {
        tags: ['Fidelidade'],
        summary: 'Consultar saldo de pontos',
        description: 'Retorna o saldo de pontos do cliente autenticado.',
        responses: {
          '200': { description: 'Saldo de pontos' },
          '401': { description: 'Não autenticado' },
          '404': { description: 'Cliente sem cadastro na fidelidade' },
        },
      },
    },

    // ESTOQUE
    '/estoque': {
      get: {
        tags: ['Estoque'],
        summary: 'Consultar estoque por unidade',
        description: 'Retorna o estoque de todos os produtos da unidade. Restrito a GERENTE e ADMIN.',
        parameters: [
          { name: 'unidadeId', in: 'query', required: true, schema: { type: 'number' }, description: 'ID da unidade' },
        ],
        responses: {
          '200': { description: 'Estoque da unidade' },
          '400': { description: 'unidadeId ausente' },
          '401': { description: 'Não autenticado' },
          '403': { description: 'Acesso negado (não é GERENTE/ADMIN)' },
        },
      },
    },
  },
};

export const swaggerSetup = swaggerUi.setup(swaggerDocument, {
  customSiteTitle: 'API Raízes do Nordeste - Documentação',
});