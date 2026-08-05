import Link from "next/link";
import { Pencil } from "lucide-react";

import { DeleteProductButton } from "./DeleteProductButton";
import { FeaturedProductButton } from "./FeaturedProductButton";

type Props = {
  product: any;
};

export function ProductAdminCard({ product }: Props) {
  const mainImage = product.product_images?.[0]?.image_url;

  return (
    <div
      className={`rounded-2xl border p-4 transition ${
        product.featured
          ? "border-yellow-400/20 bg-yellow-400/[0.04]"
          : "border-white/10 bg-white/5"
      }`}
    >
      <div className="flex flex-col gap-5 md:flex-row md:items-center">
        <div className="h-28 w-28 shrink-0 overflow-hidden rounded-xl border border-white/10 bg-black/30">
          {mainImage ? (
            <img
              src={mainImage}
              alt={product.name}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-sm text-white/30">
              Sin foto
            </div>
          )}
        </div>

        <div className="flex-1">
          <div className="flex flex-wrap items-center gap-3">
            <h3 className="text-lg font-bold">
              {product.name}
            </h3>

            {product.featured && (
              <span className="rounded-full border border-yellow-400/30 bg-yellow-400/10 px-2.5 py-1 text-xs font-bold text-yellow-300">
                ⭐ Destacado
              </span>
            )}
          </div>

          <div className="mt-3 grid gap-2 text-sm text-white/60 md:grid-cols-4">
            <p>
              Categoría:{" "}
              {product.categories?.name || "Sin categoría"}
            </p>

            <p>
              Precio: Q{Number(product.price).toFixed(2)}
            </p>

            <p>
              Stock: {product.stock}
            </p>

            <p>
              {product.active ? "🟢 Activo" : "⚪ Inactivo"}
            </p>
          </div>

          {product.product_images?.length > 0 && (
            <p className="mt-2 text-xs text-white/40">
              {product.product_images.length}{" "}
              {product.product_images.length === 1
                ? "imagen"
                : "imágenes"}
            </p>
          )}
        </div>

        <div className="flex flex-wrap gap-2 md:justify-end">
          <FeaturedProductButton
            productId={product.id}
            featured={Boolean(product.featured)}
          />

          <Link
            href={`/admin/productos/${product.id}/editar`}
            className="inline-flex items-center gap-2 rounded-xl border border-cyan-500/30 px-3 py-2 text-sm text-cyan-300 transition hover:bg-cyan-500/10"
          >
            <Pencil size={16} />
            Editar
          </Link>

          <DeleteProductButton
            productId={product.id}
            productName={product.name}
          />
        </div>
      </div>
    </div>
  );
}