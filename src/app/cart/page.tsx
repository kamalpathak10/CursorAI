import Image from "next/image";
import Link from "next/link";

import { CartItemControls } from "@/components/cart-item-controls";
import { CheckoutButton } from "@/components/checkout-button";
import { calculateCartTotals, getOrCreateCart } from "@/lib/store";
import { formatCurrency } from "@/lib/utils";

export default async function CartPage() {
  const cart = await getOrCreateCart();
  const items = cart?.items ?? [];
  const totals = calculateCartTotals(items);

  if (!items.length) {
    return (
      <div className="rounded-xl border bg-white p-8 text-center">
        <h1 className="text-2xl font-bold">Your cart is empty</h1>
        <p className="mt-2 text-zinc-600">Explore products and add your favorites.</p>
        <Link href="/catalog" className="mt-5 inline-block rounded-md bg-black px-4 py-2 text-white">
          Browse catalog
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-6 md:grid-cols-[1fr_320px]">
      <section className="space-y-3">
        <h1 className="text-3xl font-bold">Cart</h1>
        {items.map((item) => {
          const image = Array.isArray(item.variant.product.images)
            ? (item.variant.product.images[0] as string | undefined)
            : undefined;
          const unit = item.variant.priceOverrideCents ?? item.variant.product.priceCents;
          return (
            <article key={item.id} className="flex gap-4 rounded-xl border bg-white p-4">
              <div className="relative h-24 w-24 overflow-hidden rounded-md bg-zinc-100">
                {image ? <Image src={image} alt={item.variant.product.name} fill className="object-cover" /> : null}
              </div>
              <div className="flex-1 space-y-2">
                <h2 className="font-semibold">{item.variant.product.name}</h2>
                <p className="text-sm text-zinc-600">{formatCurrency(unit)}</p>
                <CartItemControls itemId={item.id} quantity={item.quantity} />
              </div>
            </article>
          );
        })}
      </section>

      <aside className="h-fit rounded-xl border bg-white p-5">
        <h2 className="text-lg font-bold">Order summary</h2>
        <div className="mt-4 space-y-2 text-sm">
          <div className="flex justify-between">
            <span>Subtotal</span>
            <span>{formatCurrency(totals.subtotal)}</span>
          </div>
          <div className="flex justify-between">
            <span>Shipping</span>
            <span>{formatCurrency(totals.shipping)}</span>
          </div>
          <div className="flex justify-between">
            <span>Tax</span>
            <span>{formatCurrency(totals.tax)}</span>
          </div>
          <div className="flex justify-between border-t pt-2 text-base font-semibold">
            <span>Total</span>
            <span>{formatCurrency(totals.total)}</span>
          </div>
        </div>
        <div className="mt-5">
          <CheckoutButton />
        </div>
      </aside>
    </div>
  );
}
