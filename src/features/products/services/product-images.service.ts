import { supabase } from "@/lib/supabase/client";

export async function deleteProductImage(
  productId: string,
  imageId: string,
  imageUrl: string
) {
  const { count, error: countError } = await supabase
    .from("product_images")
    .select("*", { count: "exact", head: true })
    .eq("product_id", productId);

  if (countError) {
    throw new Error(countError.message);
  }

  if ((count ?? 0) <= 1) {
    throw new Error(
      "El producto debe conservar al menos una fotografía."
    );
  }

  const { error: deleteError } = await supabase
    .from("product_images")
    .delete()
    .eq("id", imageId)
    .eq("product_id", productId);

  if (deleteError) {
    throw new Error(deleteError.message);
  }

  // Intentar limpiar también el archivo físico del Storage.
  const marker = "/storage/v1/object/public/products/";
  const markerIndex = imageUrl.indexOf(marker);

  if (markerIndex !== -1) {
    const filePath = imageUrl.substring(
      markerIndex + marker.length
    );

    const { error: storageError } = await supabase.storage
      .from("products")
      .remove([filePath]);

    if (storageError) {
      console.warn(
        "La imagen se eliminó del producto, pero no del Storage:",
        storageError.message
      );
    }
  }
}