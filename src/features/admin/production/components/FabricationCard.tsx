"use client";
import { useState, useTransition } from "react";
import { ProductionTrash } from "./ProductionTrash";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase/client";
import type { AppProduction } from "../services/getAppProduction";

export function FabricationCard({ order }: { order: AppProduction }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [message, setMessage] = useState("");
  const [customer, setCustomer] = useState("");
  const units = order.items.reduce((sum, item) => sum + item.quantity, 0);
  const finishing = order.status === "in_production";

  function advance() {
    if (
      finishing &&
      !window.confirm(`¿Registrar ${units} unidades terminadas en inventario?`)
    )
      return;
    start(async () => {
      const result = finishing
        ? await supabase.rpc("mapache_finish_production", {
            p_id: order.id,
            p_version: order.version,
            p_customer: customer.trim(),
          })
        : await supabase.rpc("mapache_order_status", {
            p_kind: "production",
            p_id: order.id,
            p_status: "in_production",
            p_payment: null,
            p_version: order.version,
          });
      setMessage(result.error?.message || "");
      router.refresh();
    });
  }

  return (
    <article
      id={`fabricacion-${order.id}`}
      className="rounded-2xl border border-violet-400/20 bg-black/20 p-4"
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-bold">Fabricación · {order.id.slice(0, 8)}</h3>
        {(order.status === "pending" || finishing) && (
          <ProductionTrash source="app" id={order.id} version={order.version}
            label={`la fabricación ${order.id.slice(0, 8)}`} disabled={pending} />
        )}
      </div>
      <p className="text-sm text-violet-200">
        {order.sale
          ? `Pedido ${order.sale.id.slice(0, 8)} · ${order.sale.customer}`
          : "Orden del taller sin venta vinculada"}
      </p>
      {order.notes && <p className="my-2 text-sm">{order.notes}</p>}
      <ul className="my-4 space-y-2">
        {order.items.map((item) => (
          <li key={item.product_id} className="flex items-center gap-3">
            {item.image ? (
              <a href={item.image} target="_blank" rel="noreferrer">
                <img
                  src={item.image}
                  alt={item.name}
                  loading="lazy"
                  className="size-20 rounded-xl bg-black object-contain"
                />
              </a>
            ) : (
              <span>Sin foto</span>
            )}
            <div>
              {item.name}
              <strong className="block text-violet-200">
                {item.quantity} unidades
              </strong>
            </div>
          </li>
        ))}
      </ul>
      {order.status !== "completed" && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            advance();
          }}
        >
          {finishing && !order.sale && (
            <label>
              Cliente para la venta
              <input
                required
                maxLength={200}
                className="my-2 block w-full rounded border p-2"
                value={customer}
                onChange={(e) => setCustomer(e.target.value)}
              />
            </label>
          )}
          <button
            disabled={pending}
            className="rounded-xl bg-violet-700 px-3 py-2 font-bold disabled:opacity-50"
          >
            {pending
              ? "Guardando…"
              : finishing
                ? `Terminar e ingresar ${units} unidades`
                : "Iniciar fabricación"}
          </button>
        </form>
      )}
      {message && <p role="alert">{message}</p>}
    </article>
  );
}
