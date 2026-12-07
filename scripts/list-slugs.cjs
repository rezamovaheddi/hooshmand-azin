// QC helper: list sample article + product slugs via Prisma client.
const { PrismaClient } = require("@prisma/client");
const db = new PrismaClient();
(async () => {
  const article = await db.article.findFirst({ where: { deletedAt: null }, select: { slug: true } });
  const product = await db.product.findFirst({
    where: { deletedAt: null },
    select: { slug: true, category: { select: { slug: true } } },
  });
  console.log(`article=${article?.slug} product=${product?.category.slug}/${product?.slug}`);
  await db.$disconnect();
})();
