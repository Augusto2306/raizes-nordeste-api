// Listar cardápio por unidade

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class ProdutoService {

  async listarPorUnidade(unidadeId: number) {
    
    const produtosUnidade = await prisma.produtoUnidade.findMany({
      where: {
        unidadeId: unidadeId,        
        disponivel: true             
      },
      include: {
        produto: {                   
          include: {
            estoques: {              
              where: {
                unidadeId: unidadeId 
              }
            }
          }
        }
      },
      orderBy: {
        produto: {
          categoria: 'asc'           
        }
      }
    });

    return produtosUnidade.map(pu => ({
      id: pu.produto.id,
      nome: pu.produto.nome,
      descricao: pu.produto.descricao,
      categoria: pu.produto.categoria,
      precoLocal: pu.precoLocal,     
      disponivel: pu.disponivel,
      estoque: pu.produto.estoques[0]?.quantidade || 0  
    }));
  }
}