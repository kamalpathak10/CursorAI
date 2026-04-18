import { cookies } from "next/headers";

export const CART_COOKIE_KEY = "cart_guest_id";

export async function getGuestCartId() {
  const cookieStore = await cookies();
  return cookieStore.get(CART_COOKIE_KEY)?.value ?? null;
}

export async function ensureGuestCartIdForAction() {
  const cookieStore = await cookies();
  const existing = cookieStore.get(CART_COOKIE_KEY)?.value;
  if (existing) return existing;
  const id = crypto.randomUUID();
  cookieStore.set(CART_COOKIE_KEY, id, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 30,
  });
  return id;
}
