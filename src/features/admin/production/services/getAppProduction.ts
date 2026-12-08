import { createSupabaseServerClient } from "@/lib/supabase/server";

type Line = { product_id: string; name: string; quantity: number };

export async function getAppProduction() {
  const db = await createSupabaseServerClient();
  const { data, error } = await db
    .from("mapache_production_orders")
    .select(
      "id,status,version,items,notes,created_at,mapache_sales_orders(id,customer)",
    )
    .in("status", ["pending", "in_production", "completed"])
    .order("created_at");
  if (error) throw new Error("No se pudieron cargar las órdenes del taller.");
  const orders = data.map((row) => ({ ...row, items: row.items as Line[] }));
  const ids = [
    ...new Set(
      orders.flatMap((row) => row.items.map((item) => item.product_id)),
    ),
  ];
  const photos = new Map<string, string>();
  for (let start = 0; start < ids.length; start += 100) {
    const result = await db
      .from("products")
      .select("id,product_images(image_url,sort_order)")
      .in("id", ids.slice(start, start + 100));
    if (result.error)
      throw new Error("No se pudieron cargar las fotos del taller.");
    for (const product of result.data) {
      const image = product.product_images.sort(
        (a, b) => a.sort_order - b.sort_order,
      )[0];
      if (image) photos.set(product.id, image.image_url);
    }
  }
  return orders.map((row) => ({
    ...row,
    sale: Array.isArray(row.mapache_sales_orders)
      ? row.mapache_sales_orders[0]
      : row.mapache_sales_orders,
    items: row.items.map((item) => ({
      ...item,
      image: photos.get(item.product_id),
    })),
  }));
}

export type AppProduction = Awaited<
  ReturnType<typeof getAppProduction>
>[number];
