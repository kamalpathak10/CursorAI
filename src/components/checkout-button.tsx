"use client";

import { useState } from "react";
import { toast } from "sonner";

export function CheckoutButton() {
  const [loading, setLoading] = useState(false);

  return (
    <button
      disabled={loading}
      onClick={async () => {
        setLoading(true);
        try {
          const res = await fetch("/api/checkout", { method: "POST" });
          const data = (await res.json()) as { url?: string; error?: string };
          if (!res.ok || !data.url) throw new Error(data.error ?? "Failed to start checkout");
          window.location.href = data.url;
        } catch (error) {
          const message = error instanceof Error ? error.message : "Checkout failed";
          toast.error(message);
          setLoading(false);
        }
      }}
      className="w-full rounded-md bg-black px-4 py-2 font-semibold text-white disabled:opacity-50"
    >
      {loading ? "Redirecting..." : "Checkout with Stripe"}
    </button>
  );
}
