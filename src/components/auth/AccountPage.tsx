import type { ReactNode } from "react";

import TransitionLink from "../../layout/TransitionLink";

export const fieldClass =
  "h-11 w-full rounded-lg border border-zinc-200 px-3.5 text-base sm:text-sm bg-zinc-50/50 outline-none transition focus:border-zinc-900 focus:bg-white";
export const submitClass =
  "flex h-11 w-full items-center justify-center rounded-lg bg-green-600 text-sm font-medium text-white transition hover:bg-green-700 active:scale-[0.99] disabled:pointer-events-none disabled:opacity-50";

/** The quiet page around a single question about someone's account. */
export default function AccountPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="min-h-dvh bg-white px-6 py-10 text-zinc-900 antialiased sm:py-16">
      <main className="mx-auto w-full max-w-sm">
        <TransitionLink to="/" className="text-xl font-bold">
          <span className="text-black">Squad</span>
          <span className="text-green-600">Up</span>
        </TransitionLink>
        <h1 className="mt-10 text-2xl font-bold tracking-tight">{title}</h1>
        {children}
      </main>
    </div>
  );
}
