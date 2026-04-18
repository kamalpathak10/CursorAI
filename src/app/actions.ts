"use server";

import { revalidatePath } from "next/cache";

import { prisma } from "@/lib/prisma";
import { cartItemSchema } from "@/lib/validators";
import { getOrCreateCart } from "@/lib/store";

export async function addToCart(input: { variantId: string; quantity?: number }) {
  const parsed = cartItemSchema.safeParse({
    variantId: input.variantId,
    quantity: input.quantity ?? 1,
  });
  if (!parsed.success) return { ok: false, error: "Invalid cart item" };

  const cart = await getOrCreateCart({ allowGuestCreate: true });
  if (!cart) return { ok: false, error: "Unable to create cart" };
  const variant = await prisma.productVariant.findUnique({
    where: { id: parsed.data.variantId },
    include: { product: true },
  });
  if (!variant || !variant.isActive || !variant.product.isActive) {
    return { ok: false, error: "Variant is unavailable" };
  }

  const existing = await prisma.cartItem.findUnique({
    where: { cartId_variantId: { cartId: cart.id, variantId: parsed.data.variantId } },
  });

  if (existing) {
    const nextQty = Math.min(existing.quantity + parsed.data.quantity, variant.stock || 1);
    await prisma.cartItem.update({
      where: { id: existing.id },
      data: { quantity: nextQty },
    });
  } else {
    await prisma.cartItem.create({
      data: {
        cartId: cart.id,
        variantId: parsed.data.variantId,
        quantity: Math.min(parsed.data.quantity, variant.stock || 1),
      },
    });
  }

  revalidatePath("/cart");
  revalidatePath("/");
  return { ok: true };
}

export async function updateCartItem(itemId: string, quantity: number) {
  if (quantity < 1) {
    await prisma.cartItem.delete({ where: { id: itemId } });
  } else {
    await prisma.cartItem.update({ where: { id: itemId }, data: { quantity } });
  }
  revalidatePath("/cart");
}

export async function removeCartItem(itemId: string) {
  await prisma.cartItem.delete({ where: { id: itemId } });
  revalidatePath("/cart");
}
