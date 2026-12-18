import { prisma } from "@/lib/prisma";
import { products as demoProducts, categories as demoCategories, Product } from "@/lib/products";

export type StorePostData = { id: string; title: string; content: string; image: string; createdAt: string };

export async function getCatalogue(): Promise<{ products: Product[]; categories: string[]; posts: StorePostData[] }> {
  try {
    const [rows, cats, postRows] = await Promise.all([
      prisma.product.findMany({ where: { active: true }, orderBy: [{ featured: "desc" }, { createdAt: "desc" }] }),
      prisma.category.findMany({ orderBy: { name: "asc" }, select: { name: true } }),
      prisma.storePost.findMany({ where: { active: true }, orderBy: { createdAt: "desc" }, take: 6 }),
    ]);
    return {
      products: rows.length ? rows.map(p => ({ id: p.id, name: p.name, slug: p.slug, category: p.category, brand: p.brand || "", price: p.price, oldPrice: p.compareAtPrice || undefined, stock: p.stock, image: p.image, description: p.description, featured: p.featured })) : demoProducts,
      categories: ["All Products", ...(cats.length ? cats.map(c => c.name) : rows.length ? Array.from(new Set(rows.map(p => p.category))) : demoCategories.slice(1))],
      posts: postRows.map(post => ({ id: post.id, title: post.title, content: post.content, image: post.image, createdAt: post.createdAt.toISOString() })),
    };
  } catch {
    return { products: demoProducts, categories: demoCategories, posts: [] };
  }
}
