import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

interface ItemPedidoInput {
  produtoId: number;
  quantidade: number;
}

interface CriarPedidoInput {
  unidadeId: number;
  clienteId: number;
  canalPedido: 'APP' | 'TOTEM' | 'BALCAO' | 'PICKUP' | 'WEB';
  itens: ItemPedidoInput[];
  formaPagamento: 'PIX' | 'CARTAO' | 'DINHEIRO';
  utilizarPontos: boolean;
  pontosResgate: number;
}

export class PedidoService {

  async criar(input: CriarPedidoInput) {
    
    // Validar se a unidade existe e está ativa
    const unidade = await prisma.unidade.findUnique({
      where: { id: input.unidadeId }
    });

    if (!unidade) {
      throw { status: 404, codigo: 'UNIDADE_NAO_ENCONTRADA', mensagem: 'Unidade não encontrada.' };
    }

    if (unidade.status !== 'ATIVA') {
      throw { status: 400, codigo: 'UNIDADE_INATIVA', mensagem: 'Esta unidade não está em operação.' };
    }

    // Validar se tem itens no pedido
    if (!input.itens || input.itens.length === 0) {
      throw { status: 400, codigo: 'PEDIDO_SEM_ITENS', mensagem: 'O pedido deve ter pelo menos um item.' };
    }

    // Validar cada item
    let subtotal = 0;
    const itensValidados = [];

    for (const item of input.itens) {
      
      // Buscar o produto na unidade
      const produtoUnidade = await prisma.produtoUnidade.findUnique({
        where: {
          produtoId_unidadeId: {           
            produtoId: item.produtoId,
            unidadeId: input.unidadeId
          }
        },
        include: {
          produto: true                    
        }
      });

      if (!produtoUnidade || !produtoUnidade.disponivel) {
        throw {
          status: 404,
          codigo: 'PRODUTO_INDISPONIVEL',
          mensagem: `Produto ID ${item.produtoId} não está disponível nesta unidade.`
        };
      }

      // Buscar o estoque do produto na unidade
      const estoque = await prisma.estoque.findUnique({
        where: {
          produtoId_unidadeId: {
            produtoId: item.produtoId,
            unidadeId: input.unidadeId
          }
        }
      });

      if (!estoque || estoque.quantidade < item.quantidade) {
        throw {
          status: 409,                     
          codigo: 'ESTOQUE_INSUFICIENTE',
          mensagem: `Estoque insuficiente para o produto "${produtoUnidade.produto.nome}". Disponível: ${estoque?.quantidade || 0}, Solicitado: ${item.quantidade}.`,
          detalhes: {
            produtoId: item.produtoId,
            disponivel: estoque?.quantidade || 0,
            solicitado: item.quantidade
          }
        };
      }

      // Calcular o subtotal
      const precoUnitario = Number(produtoUnidade.precoLocal);
      subtotal += precoUnitario * item.quantidade;

      // Guardar o item validado para criar depois
      itensValidados.push({
        produtoId: item.produtoId,
        quantidade: item.quantidade,
        precoUnitario: precoUnitario,
        nome: produtoUnidade.produto.nome
      });
    }

    // Calcular desconto (fidelidade)
    let desconto = 0;
    let pontosUtilizados = 0;

    if (input.utilizarPontos && input.pontosResgate > 0) {
      // Buscar o saldo de fidelidade do cliente
      const fidelidade = await prisma.fidelidade.findUnique({
        where: { clienteId: input.clienteId }
      });

      if (fidelidade && fidelidade.pontos >= input.pontosResgate) {
        desconto = input.pontosResgate * 0.01;
        if (desconto > subtotal * 0.5) {
          desconto = subtotal * 0.5;
          pontosUtilizados = Math.floor(desconto * 100);
        } else {
          pontosUtilizados = input.pontosResgate;
        }
      }
    }

    // Calcular total
    const total = subtotal - desconto;

    // Criar o pedido, itens, pagamento mock e baixar estoque
    const pedido = await prisma.$transaction(async (tx) => {
      
      // Criar o pedido
      const novoPedido = await tx.pedido.create({
        data: {
          clienteId: input.clienteId,
          unidadeId: input.unidadeId,
          canalOrigem: input.canalPedido,
          status: 'AGUARDANDO_PAGAMENTO',
          subtotal: subtotal,
          desconto: desconto,
          total: total,
          pontosUtilizados: pontosUtilizados
        }
      });

      // Criar os itens do pedido
      for (const item of itensValidados) {
        await tx.itemPedido.create({
          data: {
            pedidoId: novoPedido.id,
            produtoId: item.produtoId,
            quantidade: item.quantidade,
            precoUnitario: item.precoUnitario
          }
        });
      }

      // Criar o pagamento mock
      await tx.pagamento.create({
        data: {
          pedidoId: novoPedido.id,
          forma: input.formaPagamento,
          status: 'PENDENTE',              
          valor: total
        }
      });

      // Baixar o estoque de cada produto
      for (const item of input.itens) {
        await tx.estoque.update({
          where: {
            produtoId_unidadeId: {
              produtoId: item.produtoId,
              unidadeId: input.unidadeId
            }
          },
          data: {
            quantidade: {
              decrement: item.quantidade   
            }
          }
        });
      }

      // Debitar da fidelidade
      if (pontosUtilizados > 0) {
        await tx.fidelidade.update({
          where: { clienteId: input.clienteId },
          data: {
            pontos: { decrement: pontosUtilizados }
          }
        });

        // Registrar a movimentação de resgate
        await tx.movimentacaoPontos.create({
          data: {
            clienteId: input.clienteId,
            pedidoId: novoPedido.id,
            tipo: 'RESGATE',
            pontos: -pontosUtilizados
          }
        });
      }

      // Registrar log de auditoria
      await tx.logAuditoria.create({
        data: {
          usuarioId: input.clienteId,
          acao: 'PEDIDO_CRIADO',
          entidade: 'Pedido',
          entidadeId: novoPedido.id,
          detalhes: {
            unidadeId: input.unidadeId,
            canal: input.canalPedido,
            total: total,
            itens: input.itens.length
          }
        }
      });

      return novoPedido;
    });

    // Retornar os dados do pedido criado
    return {
      pedidoId: pedido.id,
      status: pedido.status,
      subtotal: Number(pedido.subtotal),
      desconto: Number(pedido.desconto),
      total: Number(pedido.total),
      pontosUtilizados: pontosUtilizados,
      itens: itensValidados.map(i => ({
        produtoId: i.produtoId,
        nome: i.nome,
        quantidade: i.quantidade,
        precoUnitario: i.precoUnitario
      })),
      criadoEm: pedido.criadoEm
    };
  }
    // Atualizar o status do pedido
  async atualizarStatus(pedidoId: number, novoStatus: string) {
    
    // Buscar o pedido atual
    const pedido = await prisma.pedido.findUnique({
      where: { id: pedidoId }
    });

    if (!pedido) {
      throw {
        status: 404,
        codigo: 'PEDIDO_NAO_ENCONTRADO',
        mensagem: 'Pedido não encontrado.'
      };
    }

    // Validar a transição de status
    const transicoesPermitidas: Record<string, string[]> = {
      'PAGO':                ['EM_PREPARO', 'CANCELADO'],
      'EM_PREPARO':          ['PRONTO', 'CANCELADO'],
      'PRONTO':              ['ENTREGUE'],
      'AGUARDANDO_PAGAMENTO':['CANCELADO'],
      'PAGAMENTO_RECUSADO':  []               
    };

    const permitidos = transicoesPermitidas[pedido.status] || [];
    
    if (!permitidos.includes(novoStatus)) {
      throw {
        status: 400,
        codigo: 'TRANSICAO_INVALIDA',
        mensagem: `Não é permitido mudar de "${pedido.status}" para "${novoStatus}". Transições permitidas: ${permitidos.join(', ') || 'nenhuma'}.`
      };
    }

    // Atualizar o status
    const pedidoAtualizado = await prisma.pedido.update({
      where: { id: pedidoId },
      data: { status: novoStatus as any }
    });

    // Registrar log de auditoria
    await prisma.logAuditoria.create({
      data: {
        usuarioId: pedido.clienteId,
        acao: 'STATUS_ATUALIZADO',
        entidade: 'Pedido',
        entidadeId: pedidoId,
        detalhes: {
          statusAnterior: pedido.status,
          statusNovo: novoStatus
        }
      }
    });

    return {
      pedidoId: pedidoAtualizado.id,
      statusAnterior: pedido.status,
      statusAtual: pedidoAtualizado.status,
      atualizadoEm: new Date()
    };
  }

  async listar(filtros: { canalPedido?: string; status?: string; unidadeId?: number }) {
    
    // Construir o filtro 
    const where: any = {};

    if (filtros.canalPedido) {
      where.canalOrigem = filtros.canalPedido;
    }

    if (filtros.status) {
      where.status = filtros.status;
    }

    if (filtros.unidadeId) {
      where.unidadeId = filtros.unidadeId;
    }

    // Buscar os pedidos no banco
    const pedidos = await prisma.pedido.findMany({
      where,
      include: {
        cliente: {
          select: { id: true, nome: true }    
        },
        unidade: {
          select: { id: true, nome: true }    
        }
      },
      orderBy: {
        criadoEm: 'desc'                      
      }
    });

    return pedidos.map(p => ({
      pedidoId: p.id,
      cliente: p.cliente.nome,
      unidade: p.unidade.nome,
      canalPedido: p.canalOrigem,
      status: p.status,
      total: Number(p.total),
      criadoEm: p.criadoEm
    }));
  }
}