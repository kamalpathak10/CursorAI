import Image from "next/image";
import { notFound } from "next/navigation";

import { AddToCartButton } from "@/components/add-to-cart-button";
import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/lib/utils";

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await prisma.product.findUnique({
    where: { slug },
    include: { variants: true, category: true },
  });

  if (!product || !product.isActive) return notFound();

  const images = Array.isArray(product.images) ? (product.images as string[]) : [];
  const firstVariant = product.variants[0];

  return (
    <div className="grid gap-8 md:grid-cols-2">
      <div className="space-y-3">
        <div className="relative h-96 overflow-hidden rounded-xl border bg-white">
          {images[0] ? <Image src={images[0]} alt={product.name} fill className="object-cover" /> : null}
        </div>
        <div className="grid grid-cols-3 gap-3">
          {images.slice(1, 4).map((img) => (
            <div key={img} className="relative h-24 overflow-hidden rounded-lg border bg-white">
              <Image src={img} alt={product.name} fill className="object-cover" />
            </div>
          ))}
        </div>
      </div>
      <div className="space-y-5">
        <p className="text-sm uppercase text-zinc-500">{product.category.name}</p>
        <h1 className="text-3xl font-bold">{product.name}</h1>
        <p className="text-xl font-semibold">{formatCurrency(product.priceCents)}</p>
        <p className="text-zinc-700">{product.description}</p>

        <div className="rounded-xl border bg-white p-4">
          <h2 className="mb-3 font-semibold">Available variants</h2>
          <ul className="space-y-2 text-sm">
            {product.variants.map((variant) => (
              <li key={variant.id} className="flex items-center justify-between rounded-md border px-3 py-2">
                <span>{variant.sku}</span>
                <span className="text-zinc-600">Stock: {variant.stock}</span>
              </li>
            ))}
          </ul>
        </div>

        {firstVariant ? <AddToCartButton variantId={firstVariant.id} /> : null}
      </div>
    </div>
  );
}
