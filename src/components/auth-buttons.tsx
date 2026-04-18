"use client";

import { signOut, useSession } from "next-auth/react";
import Link from "next/link";

export function AuthButtons() {
  const { data } = useSession();

  if (data?.user) {
    return (
      <div className="flex items-center gap-3 text-sm">
        <Link href="/account" className="hover:underline">
          {data.user.name ?? "Account"}
        </Link>
        <button
          onClick={() => signOut({ callbackUrl: "/" })}
          className="rounded-md border px-2 py-1 hover:bg-zinc-100"
        >
          Logout
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 text-sm">
      <Link href="/login" className="hover:underline">
        Login
      </Link>
      <Link href="/register" className="rounded-md bg-black px-2 py-1 text-white">
        Sign up
      </Link>
    </div>
  );
}
