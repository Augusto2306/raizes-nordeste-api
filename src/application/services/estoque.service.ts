import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class EstoqueService {

  async consultarPorUnidade(unidadeId: number) {
    
    // Verificar se a unidade existe
    const unidade = await prisma.unidade.findUnique({
      where: { id: unidadeId }
    });

    if (!unidade) {
      throw {
        status: 404,
        codigo: 'UNIDADE_NAO_ENCONTRADA',
        mensagem: 'Unidade não encontrada.'
      };
    }

    // Buscar todos os registros de estoque da unidade
    const estoques = await prisma.estoque.findMany({
      where: { unidadeId: unidadeId },
      include: {
        produto: {                           
          select: {
            id: true,
            nome: true,
            categoria: true
          }
        }
      },
      orderBy: {
        produto: {
          nome: 'asc'                        
        }
      }
    });

    return {
      unidadeId: unidadeId,
      unidadeNome: unidade.nome,
      itens: estoques.map(e => ({
        produtoId: e.produtoId,
        nome: e.produto.nome,
        categoria: e.produto.categoria,
        quantidade: e.quantidade,
        quantidadeMinima: e.quantidadeMinima,
        status: e.quantidade <= e.quantidadeMinima ? 'BAIXO' : 'NORMAL'   
      })),
      totalProdutos: estoques.length
    };
  }
}