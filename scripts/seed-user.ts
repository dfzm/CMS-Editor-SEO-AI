import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const clientPassword = await bcrypt.hash(process.env.SEED_CLIENT_PASSWORD || 'client123', 10);
  const seoPassword = await bcrypt.hash(process.env.SEED_SEO_PASSWORD || 'seo123', 10);

  // Create CLIENT user
  const client = await prisma.users.upsert({
    where: { email: 'client@example.com' },
    update: {},
    create: {
      email: 'client@example.com',
      name: 'Client User',
      password: clientPassword,
      role: 'CLIENT',
    },
  });

  // Create SEO user
  const seo = await prisma.users.upsert({
    where: { email: 'seo@example.com' },
    update: {},
    create: {
      email: 'seo@example.com',
      name: 'SEO Editor',
      password: seoPassword,
      role: 'SEO',
    },
  });

  console.log('✅ Test users created:');
  console.log('---');
  console.log('Email: client@example.com | Pass: client123 | Role: CLIENT');
  console.log('Email: seo@example.com    | Pass: seo123    | Role: SEO');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
