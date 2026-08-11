import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const serials: string[] = [];
  for (let i = 1; i <= 500; i++) {
    // Produces SPG-001, SPG-002, ... SPG-500
    const padded = String(i).padStart(3, "0");
    serials.push(`SPG-${padded}`);
  }

  // createMany with skipDuplicates lets you re-run this safely without
  // erroring on serials that already exist from a previous run.
  const result = await prisma.device.createMany({
    data: serials.map((serial) => ({ serial })),
    skipDuplicates: true,
  });

  console.log(`Seeded ${result.count} new device serials (500 total defined).`);
}

main()
  .catch((err) => {
    console.error("Seeding failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
