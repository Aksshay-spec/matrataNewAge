// server/scripts/seed-admin.ts
// Usage: npm run seed:admin
//
// Creates the first ADMIN account (admins are never created through the API).
// Override the defaults with env vars, e.g.
//   ADMIN_EMAIL=me@matrata.in ADMIN_PASSWORD='Str0ng!Pass' npm run seed:admin
import { randomUUID } from "node:crypto";
import { prisma } from "../config/db";
import { hashPassword } from "../modules/auth/utils/password";
import { generateDisplayCode } from "../shared/utils/generateDisplayCode";

const ADMIN_NAME = process.env.ADMIN_NAME ?? "Super Admin";
const ADMIN_EMAIL = process.env.ADMIN_EMAIL ?? "dev@matrata.in";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? "Admin@123";

async function main() {
  console.log("🌱 Seeding admin user...\n");

  const existing = await prisma.user.findUnique({
    where: { email: ADMIN_EMAIL },
  });

  if (existing) {
    console.log(`⚠️  A user with email "${ADMIN_EMAIL}" already exists.`);
    console.log(`   ID          : ${existing.id}`);
    console.log(`   DisplayCode : ${existing.displayCode}`);
    console.log(`   Role        : ${existing.role}`);
    console.log("\nNo changes made.");
    return;
  }

  const id = randomUUID();
  const admin = await prisma.user.create({
    data: {
      id,
      displayCode: generateDisplayCode(id, "USR"),
      name: ADMIN_NAME,
      email: ADMIN_EMAIL,
      passwordHash: await hashPassword(ADMIN_PASSWORD),
      role: "ADMIN",
      isActive: true,
    },
  });

  console.log("✅ Admin user created successfully!\n");
  console.log(`   Name        : ${admin.name}`);
  console.log(`   Email       : ${admin.email}`);
  console.log(`   DisplayCode : ${admin.displayCode}`);
  console.log(`   Role        : ${admin.role}`);
  console.log("\n🔑 Login with the email above and the password you configured.");
}

main()
  .catch((error) => {
    console.error("❌ Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
