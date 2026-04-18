import { getServerSession } from "next-auth";

import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ensureGuestCartIdForAction, getGuestCartId } from "@/lib/session";

export async function getCurrentUserId() {
  const session = await getServerSession(authOptions);
  return session?.user?.id ?? null;
}

export async function getOrCreateCart(options?: { allowGuestCreate?: boolean }) {
  const userId = await getCurrentUserId();

  if (userId) {
    const existing = await prisma.cart.findFirst({
      where: { userId },
      include: {
        items: { include: { variant: { include: { product: true } } } },
      },
      orderBy: { updatedAt: "desc" },
    });
    if (existing) return existing;
    return prisma.cart.create({
      data: { userId },
      include: {
        items: { include: { variant: { include: { product: true } } } },
      },
    });
  }

  const guestId = options?.allowGuestCreate
    ? await ensureGuestCartIdForAction()
    : await getGuestCartId();
  if (!guestId) return null;
  const existing = await prisma.cart.findFirst({
    where: { guestId },
    include: {
      items: { include: { variant: { include: { product: true } } } },
    },
    orderBy: { updatedAt: "desc" },
  });

  if (existing) return existing;
  return prisma.cart.create({
    data: { guestId },
    include: {
      items: { include: { variant: { include: { product: true } } } },
    },
  });
}

export function calculateCartTotals(
  items: Array<{
    quantity: number;
    variant: {
      priceOverrideCents: number | null;
      product: { priceCents: number };
    };
  }>,
) {
  const subtotal = items.reduce((sum, item) => {
    const unit = item.variant.priceOverrideCents ?? item.variant.product.priceCents;
    return sum + unit * item.quantity;
  }, 0);

  const shipping = subtotal > 7500 ? 0 : 799;
  const tax = Math.round(subtotal * 0.07);
  const total = subtotal + shipping + tax;
  return { subtotal, shipping, tax, total };
}
