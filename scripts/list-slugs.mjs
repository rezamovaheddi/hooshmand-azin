// QC helper: list one article slug + one product slug from the dev DB.
import Database from "better-sqlite3";
const db = new Database("apps/web/prisma/dev.db", { readonly: true });
const article = db.prepare("SELECT slug FROM Article WHERE deletedAt IS NULL LIMIT 1").get();
const product = db.prepare(`
  SELECT p.slug AS productSlug, c.slug AS categorySlug
  FROM Product p JOIN ProductCategory c ON c.id = p.categoryId
  WHERE p.deletedAt IS NULL LIMIT 1`).get();
console.log("article:", article?.slug, "| product:", product?.categorySlug + "/" + product?.productSlug);
