import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

const connectionString = `${process.env.DATABASE_URL}`;
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("Checking database...");
  const logsCount = await prisma.log.count();
  console.log(`Total logs in database: ${logsCount}`);

  if (logsCount > 0) {
    const latestLogs = await prisma.log.findMany({
      orderBy: { timestamp: "desc" },
      take: 5,
    });
    console.log("Latest 5 logs:");
    console.log(JSON.stringify(latestLogs, null, 2));

    const oldestLogs = await prisma.log.findMany({
      orderBy: { timestamp: "asc" },
      take: 5,
    });
    console.log("Oldest 5 logs:");
    console.log(JSON.stringify(oldestLogs, null, 2));
  }

  const projects = await prisma.project.findMany();
  console.log("Projects in DB:");
  console.log(JSON.stringify(projects, null, 2));

  await prisma.$disconnect();
  await pool.end();
}

main().catch(err => {
  console.error("Error running script:", err);
});
