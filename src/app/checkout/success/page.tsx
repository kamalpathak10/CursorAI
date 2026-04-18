import Link from "next/link";

import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/lib/utils";

export default async function CheckoutSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ orderId?: string }>;
}) {
  const { orderId } = await searchParams;
  const order = orderId
    ? await prisma.order.findUnique({
        where: { id: orderId },
        include: { items: true },
      })
    : null;

  if (order && order.status === "PENDING") {
    await prisma.order.update({
      where: { id: order.id },
      data: { status: "PAID" },
    });
  }

  return (
    <div className="mx-auto max-w-2xl rounded-xl border bg-white p-8 text-center">
      <h1 className="text-3xl font-bold">Order confirmed</h1>
      <p className="mt-3 text-zinc-600">Thank you for your purchase. Your payment was received.</p>
      {order ? (
        <div className="mt-6 rounded-lg bg-zinc-50 p-4 text-left">
          <p className="text-sm text-zinc-500">Order ID</p>
          <p className="font-mono text-sm">{order.id}</p>
          <p className="mt-2 text-sm text-zinc-500">Total</p>
          <p className="font-semibold">{formatCurrency(order.totalCents)}</p>
        </div>
      ) : null}
      <div className="mt-6 flex justify-center gap-3">
        <Link href="/orders" className="rounded-md border px-4 py-2">
          View orders
        </Link>
        <Link href="/catalog" className="rounded-md bg-black px-4 py-2 text-white">
          Continue shopping
        </Link>
      </div>
    </div>
  );
}
