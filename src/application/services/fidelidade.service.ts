import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class FidelidadeService {

  // Retornar o saldo de pontos do cliente
  async consultarSaldo(clienteId: number) {
    
    const fidelidade = await prisma.fidelidade.findUnique({
      where: { clienteId: clienteId }
    });

    if (!fidelidade) {
      throw {
        status: 404,
        codigo: 'FIDELIDADE_NAO_ENCONTRADA',
        mensagem: 'Cliente não possui cadastro no programa de fidelidade.'
      };
    }

    return {
      clienteId: fidelidade.clienteId,
      pontos: fidelidade.pontos,
      equivalenteReais: fidelidade.pontos * 0.01,    
      atualizadoEm: fidelidade.atualizadoEm
    };
  }
}