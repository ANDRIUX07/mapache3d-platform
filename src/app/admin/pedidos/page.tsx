import { ClipboardList } from "lucide-react";

import { AdminOrdersTable } from "@/features/admin/components/AdminOrdersTable";
import { getAdminOrders } from "@/features/admin/orders/services/getAdminOrders";

import { createSupabaseServerClient } from "@/lib/supabase/server";

function sellerLabel(name: string | null) {
  const label = name?.split("@")[0]?.trim();
  if (!label) return "Sin vendedor";
  return /^kimberly/i.test(label) ? "Kim" : label;
}

const statusLabels: Record<string, string> = {
  pending: "Pendiente",
  completed: "Completado",
  cancelled: "Cancelado",
  paid: "Pagado",
};

const currency = new Intl.NumberFormat("es-GT", { style: "currency", currency: "GTQ" });
const date = new Intl.DateTimeFormat("es-GT", { dateStyle: "medium", timeZone: "America/Guatemala" });

async function getAppSales() {
  const supabase = await createSupabaseServerClient();
  return supabase.from("mapache_sales_orders")
    .select("id, production_id, seller_name, customer, created_at, status, payment_status, total")
    .order("created_at", { ascending: false })
    .order("id");
}

export default async function AdminOrdersPage() {
  const [orders, sales] = await Promise.all([getAdminOrders(), getAppSales()]);

  return (
    <section>
      <div className="mb-8">
        <div className="inline-flex items-center gap-2 rounded-full border border-violet-500/20 bg-violet-500/10 px-4 py-2 text-sm font-bold text-violet-300">
          <ClipboardList size={16} />
          Gestión de pedidos
        </div>

        <h1 className="mt-4 text-4xl font-black">
          Pedidos
        </h1>

        <p className="mt-3 max-w-2xl text-white/55">
          Revisa los pedidos registrados, contacta al cliente y
          administra el flujo de producción y entrega.
        </p>
      </div>

      <h2 className="mb-3 text-xl font-bold">Ventas de la app</h2>
      {sales.error ? (
        <p role="alert">No se pudieron cargar las ventas de la app. Volvé a cargar la página.</p>
      ) : !sales.data?.length ? (
        <p>No hay ventas de la app visibles para tu cuenta.</p>
      ) : (
        <div className="overflow-x-auto rounded-3xl border border-white/10 bg-white/[0.03]">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-white/10 text-white/60">
              <tr>{["Pedido", "Origen", "Cliente", "Estado", "Pago", "Total", "Fecha"].map(
                (label) => <th key={label} scope="col" className="px-4 py-3">{label}</th>
              )}</tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {sales.data.map((sale) => (
                <tr key={sale.id}>
                  <td className="px-4 py-3 font-mono" title={sale.id}><a className="underline text-violet-200" href={`/admin/produccion#fabricacion-${sale.production_id}`}>{sale.id.slice(0, 8)}</a></td>
                  <td className="whitespace-nowrap px-4 py-3 text-violet-300">
                    App · {sellerLabel(sale.seller_name)}
                  </td>
                  <td className="px-4 py-3">{sale.customer || "Sin nombre"}</td>
                  <td className="px-4 py-3">{statusLabels[sale.status] ?? sale.status}</td>
                  <td className="px-4 py-3">{statusLabels[sale.payment_status] ?? sale.payment_status}</td>
                  <td className="px-4 py-3 font-bold text-orange-300">{currency.format(Number(sale.total))}</td>
                  <td className="whitespace-nowrap px-4 py-3">{date.format(new Date(sale.created_at))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <h2 className="mb-3 mt-8 text-xl font-bold">Pedidos de la tienda web</h2>
      <AdminOrdersTable orders={orders} />
    </section>
  );
}
