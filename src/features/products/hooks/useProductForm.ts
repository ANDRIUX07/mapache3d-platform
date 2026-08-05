"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { createProductAction } from "../actions/create-product";
import { updateProductAction } from "../actions/update-product";

type Options = {
  productId?: string;
  currentSlug?: string;
};

type ProductFormData = {
  name: string;
  categoryId: string;
  shortDescription: string;
  description: string;
  price: number;
  stock: number;
  weightGrams: number;
  printTimeMinutes: number;
  material: string;
  featured: boolean;
  active: boolean;
  files: File[];
};

export function useProductForm(options: Options = {}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const editing = Boolean(options.productId);

  async function saveProduct(data: ProductFormData) {
    try {
      setLoading(true);

      if (options.productId) {
        await updateProductAction({
          id: options.productId,
          slug: options.currentSlug ?? "",
          ...data,
        });

        alert("✅ Producto actualizado correctamente.");
      } else {
        await createProductAction({
          ...data,
          slug: "",
        });

        alert("✅ Producto creado correctamente.");
      }

      router.push("/admin/productos");
      router.refresh();
    } catch (error) {
      console.error(error);

      alert(
        editing
          ? "❌ Error al actualizar el producto."
          : "❌ Error al crear el producto."
      );
    } finally {
      setLoading(false);
    }
  }

  return {
    loading,
    editing,
    saveProduct,
  };
}