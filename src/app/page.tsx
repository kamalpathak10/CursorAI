import Image from "next/image";
import Link from "next/link";

import { AddToCartButton } from "@/components/add-to-cart-button";
import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/lib/utils";

export default async function Home() {
  const categories = await prisma.category.findMany({
    take: 4,
    orderBy: { name: "asc" },
  });
  const featured = await prisma.product.findMany({
    where: { isActive: true },
    include: { variants: true, category: true },
    take: 6,
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-10">
      <section className="rounded-2xl bg-gradient-to-r from-zinc-900 to-zinc-700 px-8 py-12 text-white">
        <p className="mb-2 text-sm uppercase tracking-wide text-zinc-300">New collection</p>
        <h1 className="max-w-2xl text-4xl font-bold">Find premium essentials for daily life</h1>
        <p className="mt-3 max-w-xl text-zinc-200">
          Discover fashion, electronics, and lifestyle products with fast checkout and secure payments.
        </p>
        <div className="mt-6">
          <Link href="/catalog" className="rounded-md bg-white px-4 py-2 font-semibold text-black">
            Shop now
          </Link>
        </div>
      </section>

      <section>
        <h2 className="mb-4 text-2xl font-bold">Featured categories</h2>
        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-4">
          {categories.map((category) => (
            <Link
              key={category.id}
              href={`/catalog?category=${category.slug}`}
              className="rounded-xl border bg-white p-4 transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <h3 className="font-semibold">{category.name}</h3>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-2xl font-bold">Featured products</h2>
          <Link href="/catalog" className="text-sm font-medium hover:underline">
            View all
          </Link>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 md:grid-cols-3">
          {featured.map((product) => {
            const firstImage = Array.isArray(product.images)
              ? (product.images[0] as string | undefined)
              : undefined;
            const firstVariant = product.variants[0];
            return (
              <article key={product.id} className="overflow-hidden rounded-xl border bg-white">
                <Link href={`/products/${product.slug}`}>
                  <div className="relative h-56 w-full bg-zinc-100">
                    {firstImage ? (
                      <Image src={firstImage} alt={product.name} fill className="object-cover" />
                    ) : null}
                  </div>
                </Link>
                <div className="space-y-3 p-4">
                  <p className="text-xs uppercase text-zinc-500">{product.category.name}</p>
                  <Link href={`/products/${product.slug}`} className="font-semibold hover:underline">
                    {product.name}
                  </Link>
                  <p className="text-sm text-zinc-600">{formatCurrency(product.priceCents)}</p>
                  {firstVariant ? <AddToCartButton variantId={firstVariant.id} /> : null}
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
