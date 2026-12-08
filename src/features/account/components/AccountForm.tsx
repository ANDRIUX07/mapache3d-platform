"use client";
import { useActionState, type ReactNode } from "react";

export function AccountForm({
  action,
  label,
  children,
}: {
  action: (form: FormData) => Promise<string>;
  label: string;
  children?: ReactNode;
}) {
  const [message, submit, pending] = useActionState(
    async (_previous: string, form: FormData) => action(form),
    "",
  );
  return (
    <form
      action={submit}
      className="space-y-3 rounded-2xl border border-white/10 p-4"
    >
      {children}
      <button
        disabled={pending}
        className="rounded-xl bg-violet-700 px-4 py-2 font-bold disabled:opacity-50"
      >
        {pending ? "Guardando…" : label}
      </button>
      <p aria-live="polite">{message}</p>
    </form>
  );
}
