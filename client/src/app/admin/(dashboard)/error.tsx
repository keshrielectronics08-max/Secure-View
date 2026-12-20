"use client";

import { AlertTriangle } from "lucide-react";

export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="admin-card max-w-md p-8 text-center">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 text-amber-500">
          <AlertTriangle className="h-6 w-6" />
        </span>
        <h1 className="mt-4 text-lg font-semibold text-slate-800">Admin panel error</h1>
        <p className="mt-1 text-xs leading-relaxed text-slate-500">
          {error.message || "Something unexpected happened."}
        </p>
        <button
          type="button"
          onClick={reset}
          className="mt-5 rounded-lg bg-navy px-4 py-2 text-xs font-semibold text-white hover:bg-navy-800"
        >
          Try again
        </button>
      </div>
    </div>
  );
}
