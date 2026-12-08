import Link from "next/link";
import type { ReactNode } from "react";

export function AccountSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <main className="mx-auto min-h-screen max-w-3xl space-y-5 p-6 text-white">
      <Link href="/account" className="text-violet-300">
        ← Mi cuenta
      </Link>
      <h1 className="text-3xl font-black">{title}</h1>
      {children}
    </main>
  );
}

export function Field({
  name,
  label,
  value,
  required = false,
}: {
  name: string;
  label: string;
  value?: string | null;
  required?: boolean;
}) {
  return (
    <label className="block">
      {label}
      <input
        name={name}
        required={required}
        defaultValue={value ?? ""}
        className="mt-1 block w-full rounded-lg border border-white/20 bg-white/5 p-2"
      />
    </label>
  );
}
