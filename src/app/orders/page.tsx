import Link from "next/link";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";

import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/lib/utils";

export default async function OrdersPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect("/login");

  const orders = await prisma.order.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    include: { items: true },
  });

  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-bold">My orders</h1>
      {orders.map((order) => (
        <article key={order.id} className="rounded-xl border bg-white p-4">
          <p className="font-mono text-xs">{order.id}</p>
          <p className="mt-1 text-sm text-zinc-600">{order.status}</p>
          <p className="mt-1 font-semibold">{formatCurrency(order.totalCents)}</p>
          <p className="mt-2 text-xs text-zinc-500">{order.items.length} items</p>
        </article>
      ))}
      {orders.length === 0 ? (
        <div className="rounded-xl border bg-white p-6">
          <p>No orders yet.</p>
          <Link href="/catalog" className="mt-3 inline-block text-sm font-medium hover:underline">
            Start shopping
          </Link>
        </div>
      ) : null}
    </div>
  );
}
