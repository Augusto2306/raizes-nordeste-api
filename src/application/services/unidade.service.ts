// Buscar, criar, editar e excluir unidades.

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class UnidadeService {

  // Retornar unidades cadastradas
  async listarTodas() {
    // Buscar no banco
    const unidades = await prisma.unidade.findMany({
      where: {
        status: 'ATIVA'       
      },
      orderBy: {
        nome: 'asc'          
      }
    });

    return unidades;
  }
}