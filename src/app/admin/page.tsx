import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";

import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/utils";

async function createCategory(formData: FormData) {
  "use server";
  const name = String(formData.get("name") ?? "").trim();
  if (!name) return;
  await prisma.category.create({
    data: { name, slug: slugify(name) },
  });
  revalidatePath("/admin");
}

async function createProduct(formData: FormData) {
  "use server";
  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const categoryId = String(formData.get("categoryId") ?? "");
  const price = Number(formData.get("priceCents") ?? 0);
  const imageUrl = String(formData.get("imageUrl") ?? "").trim();
  if (!name || !description || !categoryId || !price || !imageUrl) return;

  await prisma.product.create({
    data: {
      name,
      description,
      categoryId,
      slug: slugify(name),
      priceCents: price,
      images: [imageUrl],
      variants: {
        create: {
          sku: `${slugify(name).toUpperCase()}-DEFAULT`,
          options: { size: "M", color: "Black" },
          stock: 25,
        },
      },
    },
  });
  revalidatePath("/admin");
  revalidatePath("/");
  revalidatePath("/catalog");
}

export default async function AdminPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect("/login");

  const user = await prisma.user.findUnique({ where: { id: session.user.id } });
  if (user?.role !== "ADMIN") {
    return (
      <div className="rounded-xl border bg-white p-6">
        <h1 className="text-2xl font-bold">Admin</h1>
        <p className="mt-2 text-zinc-600">You are signed in, but your account does not have admin access.</p>
      </div>
    );
  }

  const [categories, products, orders] = await Promise.all([
    prisma.category.findMany({ orderBy: { name: "asc" } }),
    prisma.product.findMany({ include: { category: true }, orderBy: { createdAt: "desc" }, take: 20 }),
    prisma.order.findMany({ include: { user: true }, orderBy: { createdAt: "desc" }, take: 20 }),
  ]);

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold">Admin dashboard</h1>

      <section className="grid gap-4 md:grid-cols-2">
        <form action={createCategory} className="space-y-3 rounded-xl border bg-white p-4">
          <h2 className="font-semibold">Create category</h2>
          <input name="name" placeholder="Category name" className="w-full rounded-md border px-3 py-2" />
          <button className="rounded-md bg-black px-4 py-2 text-white">Add category</button>
        </form>

        <form action={createProduct} className="space-y-3 rounded-xl border bg-white p-4">
          <h2 className="font-semibold">Create product</h2>
          <input name="name" placeholder="Product name" className="w-full rounded-md border px-3 py-2" />
          <textarea name="description" placeholder="Description" className="w-full rounded-md border px-3 py-2" />
          <input
            name="priceCents"
            type="number"
            min={1}
            placeholder="Price in cents (e.g. 4999)"
            className="w-full rounded-md border px-3 py-2"
          />
          <input name="imageUrl" placeholder="Image URL" className="w-full rounded-md border px-3 py-2" />
          <select name="categoryId" className="w-full rounded-md border px-3 py-2">
            <option value="">Select category</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
          <button className="rounded-md bg-black px-4 py-2 text-white">Add product</button>
        </form>
      </section>

      <section className="rounded-xl border bg-white p-4">
        <h2 className="mb-3 text-xl font-semibold">Products</h2>
        <div className="space-y-2 text-sm">
          {products.map((product) => (
            <div key={product.id} className="rounded-md border px-3 py-2">
              {product.name} - {product.category.name}
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-xl border bg-white p-4">
        <h2 className="mb-3 text-xl font-semibold">Recent orders</h2>
        <div className="space-y-2 text-sm">
          {orders.map((order) => (
            <div key={order.id} className="rounded-md border px-3 py-2">
              <p className="font-mono text-xs">{order.id}</p>
              <p>
                {order.status} - {order.user.email}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
