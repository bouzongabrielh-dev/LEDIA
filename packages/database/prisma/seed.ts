// Dev seed — crea un workspace + admin de prueba para arrancar.
// Ejecutar con: pnpm --filter @leia/database prisma:seed
import { PrismaClient } from '../src/generated/client';

const prisma = new PrismaClient();

async function main() {
  const workspace = await prisma.workspace.upsert({
    where: { subdomain: 'demo' },
    update: {},
    create: {
      name: 'Demo Workspace',
      subdomain: 'demo',
      plan: 'FREE',
    },
  });

  const admin = await prisma.user.upsert({
    where: { email: 'admin@leia.dev' },
    update: {},
    create: {
      email: 'admin@leia.dev',
      name: 'Admin Demo',
      role: 'ADMIN',
      workspaceId: workspace.id,
      // dev only — password "leia-dev" hasheado con argon2 al primer login real
      passwordHash: null,
    },
  });

  console.log('✓ Seed completo');
  console.log(`  Workspace: ${workspace.name} (${workspace.id})`);
  console.log(`  Admin:     ${admin.email}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
