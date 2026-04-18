"use client";

import { useTransition } from "react";
import { toast } from "sonner";

import { addToCart } from "@/app/actions";

export function AddToCartButton({ variantId }: { variantId: string }) {
  const [pending, startTransition] = useTransition();

  return (
    <button
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          const res = await addToCart({ variantId, quantity: 1 });
          if (res.ok) toast.success("Added to cart");
          else toast.error(res.error ?? "Unable to add to cart");
        })
      }
      className="rounded-md bg-black px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
    >
      {pending ? "Adding..." : "Add to cart"}
    </button>
  );
}
