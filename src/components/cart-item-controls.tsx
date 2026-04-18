"use client";

import { useTransition } from "react";
import { toast } from "sonner";

import { removeCartItem, updateCartItem } from "@/app/actions";

export function CartItemControls({
  itemId,
  quantity,
}: {
  itemId: string;
  quantity: number;
}) {
  const [pending, startTransition] = useTransition();

  return (
    <div className="flex items-center gap-2">
      <button
        disabled={pending}
        className="rounded border px-2 py-1 disabled:opacity-50"
        onClick={() =>
          startTransition(async () => {
            await updateCartItem(itemId, quantity - 1);
          })
        }
      >
        -
      </button>
      <span className="min-w-8 text-center">{quantity}</span>
      <button
        disabled={pending}
        className="rounded border px-2 py-1 disabled:opacity-50"
        onClick={() =>
          startTransition(async () => {
            await updateCartItem(itemId, quantity + 1);
          })
        }
      >
        +
      </button>
      <button
        disabled={pending}
        className="ml-3 text-sm text-red-600 disabled:opacity-50"
        onClick={() =>
          startTransition(async () => {
            await removeCartItem(itemId);
            toast.success("Removed item");
          })
        }
      >
        Remove
      </button>
    </div>
  );
}
