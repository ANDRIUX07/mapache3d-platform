"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import { useRouter } from "next/navigation";

import { updateProductFeatured } from "../services/featured-product.service";

type Props = {
  productId: string;
  featured: boolean;
};

export function FeaturedProductButton({
  productId,
  featured,
}: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleToggleFeatured() {
    try {
      setLoading(true);

      await updateProductFeatured(productId, !featured);

      router.refresh();
    } catch (error) {
      console.error(error);
      alert("No se pudo actualizar el producto destacado.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleToggleFeatured}
      disabled={loading}
      className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-sm transition disabled:opacity-50 ${
        featured
          ? "border-yellow-400/40 bg-yellow-400/10 text-yellow-300 hover:bg-yellow-400/20"
          : "border-white/10 text-white/60 hover:bg-white/10 hover:text-white"
      }`}
    >
      <Star
        size={16}
        className={featured ? "fill-yellow-300" : ""}
      />

      {loading
        ? "Guardando..."
        : featured
          ? "Quitar destacado"
          : "Destacar"}
    </button>
  );
}