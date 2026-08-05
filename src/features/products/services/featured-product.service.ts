import { supabase } from "@/lib/supabase/client";

export async function updateProductFeatured(
  productId: string,
  featured: boolean
) {
  const { error } = await supabase
    .from("products")
    .update({
      featured,
    })
    .eq("id", productId);

  if (error) {
    throw new Error(error.message);
  }
}