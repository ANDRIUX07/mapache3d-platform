import Link from "next/link";
import { notFound } from "next/navigation";

import { ProductForm } from "@/features/products/components/ProductForm";
import { getProductById } from "@/features/products/services/products.service";

type Props = {
  params: Promise<{
    productId: string;
  }>;
};

export default async function EditProductPage({ params }: Props) {
  const { productId } = await params;

  const product = await getProductById(productId);

  if (!product) {
    notFound();
  }

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="mb-2 text-sm font-bold uppercase tracking-wider text-violet-400">
            Editar producto
          </p>

          <h1 className="text-4xl font-black">
            {product.name}
          </h1>

          <p className="mt-2 text-white/60">
            Modifica la información, fotografías y configuración del producto.
          </p>
        </div>

        <Link
          href="/admin/productos"
          className="rounded-xl border border-white/10 px-5 py-3 text-sm font-bold text-white/70 transition hover:bg-white/10 hover:text-white"
        >
          ← Volver a productos
        </Link>
      </div>

      <ProductForm initialProduct={product} />
    </div>
  );
}