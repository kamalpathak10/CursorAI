import Link from "next/link";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";

import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function AccountPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect("/login");

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: { orders: { orderBy: { createdAt: "desc" }, take: 5 } },
  });

  return (
    <div className="space-y-6">
      <section className="rounded-xl border bg-white p-6">
        <h1 className="text-2xl font-bold">My account</h1>
        <p className="mt-2 text-zinc-600">{user?.email}</p>
      </section>
      <section className="rounded-xl border bg-white p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold">Recent orders</h2>
          <Link href="/orders" className="text-sm font-medium hover:underline">
            View all
          </Link>
        </div>
        <ul className="space-y-2 text-sm">
          {user?.orders.map((order) => (
            <li key={order.id} className="rounded-md border px-3 py-2">
              <p className="font-mono text-xs">{order.id}</p>
              <p className="text-zinc-600">{order.status}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
