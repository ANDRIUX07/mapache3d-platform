import { supabase } from "@/lib/supabase/client";

export type CreateProductInput = {
  name: string;
  slug: string;
  categoryId: string | null;
  shortDescription: string;
  description: string;
  price: number;
  stock: number;
  weightGrams: number;
  printTimeMinutes: number;
  material: string;
  active: boolean;
  featured: boolean;
};

export type UpdateProductInput = CreateProductInput & {
  id: string;
};

export async function createProduct(input: CreateProductInput) {
  const { data, error } = await supabase
    .from("products")
    .insert({
      name: input.name,
      slug: input.slug,
      category_id: input.categoryId,
      short_description: input.shortDescription,
      description: input.description,
      price: input.price,
      stock: input.stock,
      weight_grams: input.weightGrams,
      print_time_minutes: input.printTimeMinutes,
      material: input.material,
      active: input.active,
      featured: input.featured,
    })
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

export async function updateProduct(input: UpdateProductInput) {
  const { data, error } = await supabase
    .from("products")
    .update({
      name: input.name,
      slug: input.slug,
      category_id: input.categoryId,
      short_description: input.shortDescription,
      description: input.description,
      price: input.price,
      stock: input.stock,
      weight_grams: input.weightGrams,
      print_time_minutes: input.printTimeMinutes,
      material: input.material,
      active: input.active,
      featured: input.featured,
    })
    .eq("id", input.id)
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

export async function createProductImages(
  productId: string,
  images: string[]
) {
  if (images.length === 0) return [];

  /*
   * Buscamos cuántas imágenes existen para que las nuevas
   * fotografías continúen el orden en vez de comenzar otra vez en 0.
   */
  const { count, error: countError } = await supabase
    .from("product_images")
    .select("*", { count: "exact", head: true })
    .eq("product_id", productId);

  if (countError) {
    throw new Error(countError.message);
  }

  const startOrder = count ?? 0;

  const rows = images.map((imageUrl, index) => ({
    product_id: productId,
    image_url: imageUrl,
    alt_text: `Imagen producto ${startOrder + index + 1}`,
    sort_order: startOrder + index,
  }));

  const { data, error } = await supabase
    .from("product_images")
    .insert(rows)
    .select();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}