import Link from "next/link";

import { AuthButtons } from "@/components/auth-buttons";
import { prisma } from "@/lib/prisma";
import { getGuestCartId } from "@/lib/session";
import { getCurrentUserId } from "@/lib/store";

export async function Navbar() {
  const userId = await getCurrentUserId();
  const guestId = !userId ? await getGuestCartId() : null;

  const cart = await prisma.cart.findFirst({
    where: userId ? { userId } : { guestId: guestId ?? undefined },
    include: { items: true },
    orderBy: { updatedAt: "desc" },
  });

  const cartCount = cart?.items.reduce((sum, item) => sum + item.quantity, 0) ?? 0;

  return (
    <header className="sticky top-0 z-30 border-b bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <nav className="flex items-center gap-5 text-sm">
          <Link href="/" className="text-lg font-bold">
            Shoply
          </Link>
          <Link href="/catalog" className="hover:underline">
            Catalog
          </Link>
          <Link href="/admin" className="hover:underline">
            Admin
          </Link>
        </nav>
        <div className="flex items-center gap-4">
          <Link href="/cart" className="text-sm font-medium">
            Cart ({cartCount})
          </Link>
          <AuthButtons />
        </div>
      </div>
    </header>
  );
}
