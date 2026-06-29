import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class PagamentoService {

  async processarWebhook(pedidoId: number, gatewayId: string, status: 'APROVADO' | 'RECUSADO') {
    
    // Buscar o pagamento vinculado ao pedido
    const pagamento = await prisma.pagamento.findUnique({
      where: { pedidoId: pedidoId }
    });

    if (!pagamento) {
      throw {
        status: 404,
        codigo: 'PAGAMENTO_NAO_ENCONTRADO',
        mensagem: 'Nenhum pagamento encontrado para este pedido.'
      };
    }

    // Atualizar o status do pagamento
    const pagamentoAtualizado = await prisma.pagamento.update({
      where: { pedidoId: pedidoId },
      data: {
        gatewayId: gatewayId,         
        status: status                
      }
    });

    // Atualizar o status do pedido
    let novoStatusPedido: string;
    let mensagem: string;

    if (status === 'APROVADO') {
      novoStatusPedido = 'PAGO';
      mensagem = 'Pagamento confirmado com sucesso.';
    } else {
      novoStatusPedido = 'PAGAMENTO_RECUSADO';
      mensagem = 'Pagamento recusado pelo gateway.';
    }

    const pedido = await prisma.pedido.update({
      where: { id: pedidoId },
      data: { status: novoStatusPedido as any }
    });

    // Registrar log de auditoria
    await prisma.logAuditoria.create({
      data: {
        usuarioId: pedido.clienteId,
        acao: status === 'APROVADO' ? 'PAGAMENTO_APROVADO' : 'PAGAMENTO_RECUSADO',
        entidade: 'Pagamento',
        entidadeId: pagamentoAtualizado.id,
        detalhes: {
          pedidoId: pedidoId,
          gatewayId: gatewayId,
          status: status
        }
      }
    });

    return {
      pedidoId: pedidoId,
      statusPagamento: pagamentoAtualizado.status,
      statusPedido: pedido.status,
      mensagem: mensagem
    };
  }
}