import Image from "next/image";
import Link from "next/link";

import { AddToCartButton } from "@/components/add-to-cart-button";
import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/lib/utils";

export default async function CatalogPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string }>;
}) {
  const { q, category } = await searchParams;

  const categories = await prisma.category.findMany({ orderBy: { name: "asc" } });
  const products = await prisma.product.findMany({
    where: {
      isActive: true,
      ...(q
        ? {
            OR: [
              { name: { contains: q } },
              { description: { contains: q } },
            ],
          }
        : {}),
      ...(category ? { category: { slug: category } } : {}),
    },
    include: { variants: true, category: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Catalog</h1>
      <form className="grid gap-3 rounded-xl border bg-white p-4 md:grid-cols-3">
        <input
          name="q"
          defaultValue={q}
          placeholder="Search products..."
          className="rounded-md border px-3 py-2"
        />
        <select name="category" defaultValue={category ?? ""} className="rounded-md border px-3 py-2">
          <option value="">All categories</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.slug}>
              {cat.name}
            </option>
          ))}
        </select>
        <button className="rounded-md bg-black px-4 py-2 text-white">Apply</button>
      </form>

      <div className="grid gap-5 sm:grid-cols-2 md:grid-cols-3">
        {products.map((product) => {
          const image = Array.isArray(product.images) ? (product.images[0] as string | undefined) : undefined;
          return (
            <article key={product.id} className="overflow-hidden rounded-xl border bg-white">
              <Link href={`/products/${product.slug}`}>
                <div className="relative h-52 w-full bg-zinc-100">
                  {image ? <Image src={image} alt={product.name} fill className="object-cover" /> : null}
                </div>
              </Link>
              <div className="space-y-2 p-4">
                <p className="text-xs uppercase text-zinc-500">{product.category.name}</p>
                <Link href={`/products/${product.slug}`} className="font-semibold hover:underline">
                  {product.name}
                </Link>
                <p className="text-sm text-zinc-600">{formatCurrency(product.priceCents)}</p>
                {product.variants[0] ? <AddToCartButton variantId={product.variants[0].id} /> : null}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
