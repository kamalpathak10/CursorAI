import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { stripe } from "@/lib/stripe";
import { calculateCartTotals, getCurrentUserId, getOrCreateCart } from "@/lib/store";

export async function POST() {
  if (!stripe) {
    return NextResponse.json(
      { error: "Stripe is not configured. Add STRIPE_SECRET_KEY." },
      { status: 400 },
    );
  }

  const userId = await getCurrentUserId();
  if (!userId) {
    return NextResponse.json({ error: "Please sign in to checkout" }, { status: 401 });
  }

  const cart = await getOrCreateCart();
  if (!cart || !cart.items.length) {
    return NextResponse.json({ error: "Cart is empty" }, { status: 400 });
  }

  const totals = calculateCartTotals(cart.items);
  const order = await prisma.order.create({
    data: {
      userId,
      subtotalCents: totals.subtotal,
      shippingCents: totals.shipping,
      taxCents: totals.tax,
      totalCents: totals.total,
      items: {
        create: cart.items.map((item) => {
          const unitPrice = item.variant.priceOverrideCents ?? item.variant.product.priceCents;
          return {
            variantId: item.variantId,
            productName: item.variant.product.name,
            productSlug: item.variant.product.slug,
            variantSku: item.variant.sku,
            variantOptions:
              item.variant.options && typeof item.variant.options === "object"
                ? item.variant.options
                : {},
            unitPriceCents: unitPrice,
            quantity: item.quantity,
            lineTotalCents: unitPrice * item.quantity,
          };
        }),
      },
    },
  });

  const origin = process.env.NEXTAUTH_URL ?? "http://localhost:3000";
  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    line_items: cart.items.map((item) => ({
      quantity: item.quantity,
      price_data: {
        currency: "usd",
        unit_amount: item.variant.priceOverrideCents ?? item.variant.product.priceCents,
        product_data: {
          name: item.variant.product.name,
          description: item.variant.product.description.slice(0, 300),
        },
      },
    })),
    success_url: `${origin}/checkout/success?orderId=${order.id}`,
    cancel_url: `${origin}/cart`,
    metadata: { orderId: order.id },
  });

  await prisma.order.update({
    where: { id: order.id },
    data: { stripeCheckoutSessionId: session.id },
  });

  return NextResponse.json({ url: session.url });
}
