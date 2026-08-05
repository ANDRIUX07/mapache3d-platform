import {
  createProductImages,
  updateProduct,
  type UpdateProductInput,
} from "../services/products-client.service";

import { uploadProductImages } from "../services/storage.service";
import { generateSlug } from "./create-product";

export type UpdateProductActionInput = UpdateProductInput & {
  files: File[];
};

export async function updateProductAction(
  input: UpdateProductActionInput
) {
  const product = await updateProduct({
    id: input.id,
    name: input.name,
    slug: input.slug || generateSlug(input.name),
    categoryId: input.categoryId || null,
    shortDescription: input.shortDescription,
    description: input.description,
    price: input.price,
    stock: input.stock,
    weightGrams: input.weightGrams,
    printTimeMinutes: input.printTimeMinutes,
    material: input.material,
    active: input.active,
    featured: input.featured,
  });

  if (input.files.length > 0) {
    const imageUrls = await uploadProductImages(input.files);

    await createProductImages(product.id, imageUrls);
  }

  return product;
}