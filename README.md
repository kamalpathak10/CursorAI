# Shoply E-commerce

Production-style e-commerce app built with Next.js App Router, TypeScript, Prisma, NextAuth, and Stripe Checkout.

## Implemented Features

- Home page with hero, featured categories, and featured products
- Product catalog with search and category filtering
- Product detail pages with image gallery and variant/stock display
- Persistent cart (guest via cookie, user via account)
- Stripe Checkout integration (test mode)
- Account pages: login, register, account summary, and orders
- Admin dashboard (role-protected) for category/product creation and order visibility
- Prisma schema with Users, Categories, Products, Variants, Cart, Orders, Addresses
- Seed script with dummy products and images

## Stack

- Next.js 16 (App Router) + TypeScript + Tailwind CSS
- Prisma + SQLite (local)
- NextAuth (Credentials + optional Google OAuth)
- Stripe Checkout
- Zod validation + Sonner toasts

## Quick Start

1. Install dependencies:

```bash
pnpm install
```

2. Configure env vars:

```bash
cp .env.example .env
```

Set at least:
- `NEXTAUTH_SECRET`
- `STRIPE_SECRET_KEY` (optional for browsing; required for checkout)

3. Run migrations and seed:

```bash
pnpm prisma migrate dev
pnpm prisma db seed
```

4. Start development server:

```bash
pnpm dev
```

Open `http://localhost:3000`.

## Demo Credentials

- Admin user is seeded as:
  - Email: `admin@shoply.dev`
  - Password: `admin123`

## Stripe Test Setup

- Add your Stripe test secret key in `.env` as `STRIPE_SECRET_KEY`
- Checkout endpoint creates a Stripe hosted session and redirects users
- Success page marks order as paid (for local demo flow)

## Notes

- Monetary values are stored in integer cents.
- Free shipping applies above `$75`.
- This project is structured for extension (inventory workflows, full admin CRUD, webhooks, and tests can be added next).
