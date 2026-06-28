import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
// Criar hash da senha do usuário de teste
  const senhaHash = await bcrypt.hash('Senha@123', 12);

  // Criar ou atualizar usuário de teste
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

  console.log('Usuário de teste criado!');
  console.log('Email: maria@email.com');
  console.log('Senha: Senha@123');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());