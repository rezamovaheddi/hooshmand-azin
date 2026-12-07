// check-db.js — dev utility: inspect inquiries + audit log
const { PrismaClient } = require("@prisma/client");
const db = new PrismaClient();

(async () => {
  const inquiries = await db.inquiry.findMany({ include: { items: true } });
  for (const i of inquiries) {
    console.log(`${i.trackingCode} | ${i.name} (${i.company}) | status=${i.status} | items=${i.items.length} | locale=${i.locale}`);
  }
  console.log("auditLog rows:", await db.auditLog.count());
  await db.$disconnect();
})();
