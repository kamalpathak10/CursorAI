import bcrypt from "bcryptjs";

import { PrismaClient } from "@prisma/client";
import { slugify } from "../src/lib/utils";

const prisma = new PrismaClient();

const sampleCategories = ["Fashion", "Electronics", "Home", "Accessories"];

const sampleProducts = [
  {
    name: "Classic Cotton T-Shirt",
    category: "Fashion",
    priceCents: 2499,
    images: ["https://images.unsplash.com/photo-1581655353564-df123a1eb820?auto=format&fit=crop&w=900&q=80"],
    description: "Soft, breathable cotton t-shirt perfect for daily wear.",
  },
  {
    name: "Wireless Noise-Canceling Headphones",
    category: "Electronics",
    priceCents: 12999,
    images: ["https://images.unsplash.com/photo-1518444065439-e933c06ce9cd?auto=format&fit=crop&w=900&q=80"],
    description: "Immersive sound with active noise cancellation and all-day battery.",
  },
  {
    name: "Minimalist Table Lamp",
    category: "Home",
    priceCents: 4599,
    images: ["https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=900&q=80"],
    description: "Elegant lamp design with warm ambient lighting.",
  },
  {
    name: "Leather Everyday Backpack",
    category: "Accessories",
    priceCents: 8999,
    images: ["https://images.unsplash.com/photo-1491637639811-60e2756cc1c7?auto=format&fit=crop&w=900&q=80"],
    description: "Durable backpack with modern styling and laptop compartment.",
  },
  {
    name: "Smart Fitness Watch",
    category: "Electronics",
    priceCents: 15999,
    images: ["https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80"],
    description: "Track workouts, heart rate, and notifications from your wrist.",
  },
  {
    name: "Ceramic Coffee Mug Set",
    category: "Home",
    priceCents: 2999,
    images: ["https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=900&q=80"],
    description: "Set of handcrafted ceramic mugs for your daily coffee ritual.",
  },
];

async function main() {
  const adminPassword = await bcrypt.hash("admin123", 10);
  await prisma.user.upsert({
    where: { email: "admin@shoply.dev" },
    update: { role: "ADMIN", password: adminPassword, name: "Shop Admin" },
    create: {
      email: "admin@shoply.dev",
      name: "Shop Admin",
      role: "ADMIN",
      password: adminPassword,
    },
  });

  for (const name of sampleCategories) {
    await prisma.category.upsert({
      where: { slug: slugify(name) },
      update: { name },
      create: { name, slug: slugify(name) },
    });
  }

  for (const product of sampleProducts) {
    const category = await prisma.category.findUniqueOrThrow({
      where: { slug: slugify(product.category) },
    });
    const slug = slugify(product.name);
    const created = await prisma.product.upsert({
      where: { slug },
      update: {
        name: product.name,
        description: product.description,
        priceCents: product.priceCents,
        images: product.images,
        categoryId: category.id,
        isActive: true,
      },
      create: {
        name: product.name,
        slug,
        description: product.description,
        priceCents: product.priceCents,
        images: product.images,
        categoryId: category.id,
      },
    });

    const existingVariant = await prisma.productVariant.findFirst({
      where: { productId: created.id },
    });

    if (!existingVariant) {
      await prisma.productVariant.create({
        data: {
          productId: created.id,
          sku: `${slug.toUpperCase()}-STD`,
          options: { size: "M", color: "Black" },
          stock: 50,
        },
      });
    }
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
