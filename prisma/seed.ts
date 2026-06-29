import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
// Criar hash da senha do usuário de teste
  const senhaHash = await bcrypt.hash('Senha@123', 12);

  // Criar/atualizar usuário de teste
  await prisma.usuario.upsert({
    where: { email: 'maria@email.com' },
    update: {},
    create: {
      nome: 'Maria Silva',
      email: 'maria@email.com',
      senhaHash: senhaHash,
      perfil: 'CLIENTE',
      cpf: '123.456.789-00',
      telefone: '(81) 99999-9999',
      consentimentoLgpd: true,
      dataConsentimento: new Date()
    }
  });

    // Criar usuário gerente para testes
  const senhaGerente = await bcrypt.hash('Senha@123', 12);
  await prisma.usuario.upsert({
    where: { email: 'gerente@email.com' },
    update: {},
    create: {
      nome: 'Carlos Gerente',
      email: 'gerente@email.com',
      senhaHash: senhaGerente,
      perfil: 'GERENTE',
      cpf: '987.654.321-00',
      telefone: '(81) 98888-8888',
      consentimentoLgpd: true,
      dataConsentimento: new Date()
    }
  });

    // Criar unidades de exemplo
  const unidadesData = [
    {
      nome: 'Raízes Recife Centro',
      endereco: 'Rua da Aurora, 150, Centro',
      cidade: 'Recife',
      estado: 'PE',
      tipo: 'COMPLETA' as const,
      status: 'ATIVA' as const
    },
    {
      nome: 'Raízes Salvador Shopping',
      endereco: 'Av. Tancredo Neves, 3133, Caminho das Árvores',
      cidade: 'Salvador',
      estado: 'BA',
      tipo: 'REDUZIDA' as const,
      status: 'ATIVA' as const
    },
    {
      nome: 'Raízes Fortaleza Beira-Mar',
      endereco: 'Av. Beira Mar, 2500, Meireles',
      cidade: 'Fortaleza',
      estado: 'CE',
      tipo: 'COMPLETA' as const,
      status: 'ATIVA' as const
    }
  ];

  // Limpar dados existentes
  await prisma.movimentacaoPontos.deleteMany();
  await prisma.logAuditoria.deleteMany();
  await prisma.itemPedido.deleteMany();
  await prisma.pagamento.deleteMany();
  await prisma.pedido.deleteMany();
  await prisma.fidelidade.deleteMany();
  await prisma.produtoUnidade.deleteMany();
  await prisma.estoque.deleteMany();
  await prisma.unidade.deleteMany();
  await prisma.produto.deleteMany();

  for (const uni of unidadesData) {
    await prisma.unidade.create({ data: uni });
  }

  console.log('Unidades criadas: 3');

    // Criar produtos de exemplo
  const produto1 = await prisma.produto.create({
    data: {
      nome: 'Tapioca de Carne de Sol',
      descricao: 'Tapioca recheada com carne de sol desfiada, queijo coalho e cebola',
      precoBase: 25.90,
      categoria: 'Tapioca',
      ativo: true
    }
  });

  const produto2 = await prisma.produto.create({
    data: {
      nome: 'Cuscuz Nordestino',
      descricao: 'Cuscuz de milho com carne seca, queijo e manteiga de garrafa',
      precoBase: 22.50,
      categoria: 'Cuscuz',
      ativo: true
    }
  });

  const produto3 = await prisma.produto.create({
    data: {
      nome: 'Suco de Cajá',
      descricao: 'Suco natural de cajá, 500ml',
      precoBase: 12.00,
      categoria: 'Bebida',
      ativo: true
    }
  });

  // Buscar unidades criadas para vincular produtos
  const unidades = await prisma.unidade.findMany();

  // Vincular produtos às unidades
  for (const unidade of unidades) {
    await prisma.produtoUnidade.createMany({
      data: [
        { produtoId: produto1.id, unidadeId: unidade.id, precoLocal: 25.90, disponivel: true },
        { produtoId: produto2.id, unidadeId: unidade.id, precoLocal: 22.50, disponivel: true },
        { produtoId: produto3.id, unidadeId: unidade.id, precoLocal: 12.00, disponivel: true }
      ],
      skipDuplicates: true
    });

    // Criar estoque inicial para cada produto na unidade
    await prisma.estoque.createMany({
      data: [
        { produtoId: produto1.id, unidadeId: unidade.id, quantidade: 20, quantidadeMinima: 5 },
        { produtoId: produto2.id, unidadeId: unidade.id, quantidade: 15, quantidadeMinima: 5 },
        { produtoId: produto3.id, unidadeId: unidade.id, quantidade: 30, quantidadeMinima: 10 }
      ],
      skipDuplicates: true
    });
  }
    // Criar fidelidade para o usuário de teste
  await prisma.fidelidade.upsert({
    where: { clienteId: 1 },
    update: { pontos: 500 },
    create: {
      clienteId: 1,
      pontos: 500
    }
  });
  console.log('Fidelidade criada: 500 pontos');
  console.log('Usuário de teste criado!');
  console.log('Email: maria@email.com');
  console.log('Senha: Senha@123');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());