"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { supabase } from "@/lib/supabase/client";

type Props = { id: string; label: string; disabled?: boolean } & (
  | { source: "app"; version: number }
  | { source: "web"; status: "confirmed" | "in_production" }
);

export function ProductionTrash(props: Props) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState("");

  function remove() {
    const effect = props.source === "web"
      ? "Se cancelará el pedido web y se liberarán las unidades reservadas."
      : "Se cancelará la fabricación y saldrá del tablero. Si tiene una venta vinculada, esa venta conserva su estado.";
    if (!window.confirm(`¿Quitar ${props.label} de Producción?\n\n${effect}`)) return;
    setError("");
    start(async () => {
      try {
        const result = props.source === "app"
          ? await supabase.rpc("mapache_order_status", {
              p_kind: "production", p_id: props.id, p_status: "cancelled",
              p_payment: null, p_version: props.version,
            })
          : await supabase.from("orders").update({ status: "cancelled" })
              .eq("id", props.id).eq("status", props.status).select("id").single();
        if (result.error) setError("No se pudo quitar la orden. Revisá su estado y tus permisos.");
        router.refresh();
      } catch {
        setError("Revisá tu conexión y actualizá el tablero.");
      }
    });
  }

  return <div className="text-right">
    <button type="button" aria-label={`Quitar ${props.label} de Producción`}
      title="Quitar de Producción" disabled={pending || props.disabled} onClick={remove}
      className="inline-flex size-11 items-center justify-center rounded-xl border border-fuchsia-400/50 bg-fuchsia-500/15 text-fuchsia-400 hover:bg-fuchsia-500/30 focus-visible:outline-2 focus-visible:outline-fuchsia-400 disabled:opacity-50">
      <Trash2 size={20} aria-hidden="true" />
    </button>
    {error && <p role="alert" className="mt-1 max-w-48 rounded bg-zinc-950 p-2 text-sm text-white">{error}</p>}
  </div>;
}
