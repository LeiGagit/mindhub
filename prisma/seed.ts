import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});
const prisma = new PrismaClient({ adapter });

async function main() {
  const password = await bcrypt.hash("password123", 10);

  const user = await prisma.user.upsert({
    where: { email: "demo@mindhub.dev" },
    update: {},
    create: {
      name: "Demo User",
      email: "demo@mindhub.dev",
      password,
    },
  });

  const category = await prisma.category.upsert({
    where: { userId_name: { userId: user.id, name: "Development" } },
    update: {},
    create: {
      name: "Development",
      userId: user.id,
    },
  });

  await prisma.link.createMany({
    skipDuplicates: true,
    data: [
      {
        userId: user.id,
        categoryId: category.id,
        title: "Next.js Docs",
        url: "https://nextjs.org/docs",
        description: "Official Next.js documentation",
      },
      {
        userId: user.id,
        title: "GitHub",
        url: "https://github.com",
        description: "Code hosting platform",
      },
    ],
  });

  await prisma.note.createMany({
    skipDuplicates: true,
    data: [
      {
        userId: user.id,
        categoryId: category.id,
        title: "Project Ideas",
        content: "Build a personal knowledge base with AI-powered summaries.",
      },
    ],
  });

  console.log("Seed completed:", { user: user.email });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
