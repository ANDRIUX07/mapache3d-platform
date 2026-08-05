"use client";

import { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";

import { ProductionCostCard } from "./ProductionCostCard";
import { ProductImageUploader } from "./ProductImageUploader";
import { useProductForm } from "../hooks/useProductForm";
import { deleteProductImage } from "../services/product-images.service";

type ExistingImage = {
  id: string;
  image_url: string;
  alt_text?: string | null;
  sort_order?: number | null;
};

type Props = {
  initialProduct?: any;
};

export function ProductForm({ initialProduct }: Props) {
  const editing = Boolean(initialProduct);

  const [name, setName] = useState(initialProduct?.name ?? "");
  const [categoryId, setCategoryId] = useState(
    initialProduct?.category_id ?? ""
  );

  const [salePrice, setSalePrice] = useState(
    Number(initialProduct?.price ?? 0)
  );

  const [weightGrams, setWeightGrams] = useState(
    Number(initialProduct?.weight_grams ?? 0)
  );

  const [printTimeMinutes, setPrintTimeMinutes] = useState(
    Number(initialProduct?.print_time_minutes ?? 0)
  );

  const [shortDescription, setShortDescription] = useState(
    initialProduct?.short_description ?? ""
  );

  const [description, setDescription] = useState(
    initialProduct?.description ?? ""
  );

  const [stock, setStock] = useState(
    Number(initialProduct?.stock ?? 1)
  );

  const [material, setMaterial] = useState(
    initialProduct?.material ?? "PLA"
  );

  const [featured, setFeatured] = useState(
    initialProduct?.featured ?? true
  );

  const [active, setActive] = useState(
    initialProduct?.active ?? true
  );

  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);

  const [existingImages, setExistingImages] = useState<ExistingImage[]>(
    initialProduct?.product_images ?? []
  );

  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  const [deletingImageId, setDeletingImageId] = useState<string | null>(
    null
  );

  const { loading, saveProduct } = useProductForm({
    productId: initialProduct?.id,
    currentSlug: initialProduct?.slug,
  });

  useEffect(() => {
    const urls = selectedFiles.map((file) =>
      URL.createObjectURL(file)
    );

    setPreviewUrls(urls);

    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [selectedFiles]);

  async function handleDeleteImage(image: ExistingImage) {
    if (!initialProduct?.id) return;

    const confirmed = confirm(
      "¿Seguro que deseas eliminar esta fotografía?"
    );

    if (!confirmed) return;

    try {
      setDeletingImageId(image.id);

      await deleteProductImage(
        initialProduct.id,
        image.id,
        image.image_url
      );

      setExistingImages((current) =>
        current.filter((item) => item.id !== image.id)
      );
    } catch (error) {
      console.error(error);

      const message =
        error instanceof Error
          ? error.message
          : "No se pudo eliminar la fotografía.";

      alert(message);
    } finally {
      setDeletingImageId(null);
    }
  }

  return (
    <form
      className="space-y-8"
      onSubmit={async (e) => {
        e.preventDefault();

        if (
          existingImages.length === 0 &&
          selectedFiles.length === 0
        ) {
          alert("Debes conservar al menos una fotografía del producto.");
          return;
        }

        await saveProduct({
          name,
          categoryId,
          shortDescription,
          description,
          price: salePrice,
          stock,
          weightGrams,
          printTimeMinutes,
          material,
          featured,
          active,
          files: selectedFiles,
        });
      }}
    >
      <section className="rounded-2xl border border-white/10 bg-white/5 p-6">
        <h2 className="text-xl font-bold">Información General</h2>

        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm text-white/70">
              Nombre del producto
            </label>

            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-black/20 p-3"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-white/70">
              Categoría
            </label>

            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-black/20 p-3"
            >
              <option value="">Seleccione una categoría</option>

              <option value="f41cb9e4-a825-4aa0-ad40-5bbe4311001b">
                Imanes
              </option>

              <option value="53e2950b-add0-447c-aead-b04acbe3b706">
                Separadores
              </option>
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm text-white/70">
              Stock
            </label>

            <input
              type="number"
              step="0.01"
              inputMode="decimal"
              value={stock}
              onChange={(e) => setStock(Number(e.target.value))}
              className="w-full rounded-xl border border-white/10 bg-black/20 p-3"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-white/70">
              Material
            </label>

            <select
              value={material}
              onChange={(e) => setMaterial(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-black/20 p-3"
            >
              <option value="PLA">PLA</option>
              <option value="PETG">PETG</option>
              <option value="TPU">TPU</option>
              <option value="ABS">ABS</option>
              <option value="ASA">ASA</option>
            </select>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-white/10 bg-white/5 p-6">
        <h2 className="text-xl font-bold">
          Precio y producción 3D
        </h2>

        <div className="mt-6 grid gap-6 md:grid-cols-3">
          <div>
            <label className="mb-2 block text-sm text-white/70">
              Precio de venta
            </label>

            <input
              type="number"
              step="0.01"
              inputMode="decimal"
              value={salePrice}
              onChange={(e) =>
                setSalePrice(Number(e.target.value))
              }
              className="w-full rounded-xl border border-white/10 bg-black/20 p-3"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-white/70">
              Peso (gramos)
            </label>

            <input
              type="number"
              step="0.01"
              inputMode="decimal"
              value={weightGrams}
              onChange={(e) =>
                setWeightGrams(Number(e.target.value))
              }
              className="w-full rounded-xl border border-white/10 bg-black/20 p-3"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-white/70">
              Tiempo impresión (minutos)
            </label>

            <input
              type="number"
              step="0.01"
              inputMode="decimal"
              value={printTimeMinutes}
              onChange={(e) =>
                setPrintTimeMinutes(Number(e.target.value))
              }
              className="w-full rounded-xl border border-white/10 bg-black/20 p-3"
            />
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-white/10 bg-white/5 p-6">
        <h2 className="text-xl font-bold">Descripción</h2>

        <div className="mt-6 space-y-6">
          <input
            placeholder="Descripción corta"
            value={shortDescription}
            onChange={(e) =>
              setShortDescription(e.target.value)
            }
            className="w-full rounded-xl border border-white/10 bg-black/20 p-3"
          />

          <textarea
            rows={6}
            placeholder="Descripción completa"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-black/20 p-3"
          />
        </div>
      </section>

      <section className="rounded-2xl border border-white/10 bg-white/5 p-6">
        <h2 className="text-xl font-bold">Estado</h2>

        <div className="mt-6 flex flex-wrap gap-6">
          <label className="flex items-center gap-3 text-white/70">
            <input
              type="checkbox"
              checked={active}
              onChange={(e) => setActive(e.target.checked)}
            />
            Producto activo
          </label>

          <label className="flex items-center gap-3 text-white/70">
            <input
              type="checkbox"
              checked={featured}
              onChange={(e) => setFeatured(e.target.checked)}
            />
            Producto destacado
          </label>
        </div>
      </section>

      <ProductionCostCard
        salePrice={salePrice}
        weightGrams={weightGrams}
        printTimeMinutes={printTimeMinutes}
      />

      {editing && existingImages.length > 0 && (
        <section className="rounded-2xl border border-white/10 bg-white/5 p-6">
          <div>
            <h2 className="text-xl font-bold">
              Fotografías actuales
            </h2>

            <p className="mt-1 text-sm text-white/50">
              Puedes eliminar fotografías que ya no quieras utilizar.
            </p>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
            {existingImages.map((image, index) => (
              <div
                key={image.id}
                className="relative overflow-hidden rounded-xl border border-white/10 bg-black/30"
              >
                <img
                  src={image.image_url}
                  alt={image.alt_text || `Imagen ${index + 1}`}
                  className="aspect-square w-full object-cover"
                />

                {index === 0 && (
                  <div className="absolute left-2 top-2 rounded-lg bg-violet-600 px-2 py-1 text-xs font-bold">
                    Principal
                  </div>
                )}

                <button
                  type="button"
                  disabled={deletingImageId === image.id}
                  onClick={() => handleDeleteImage(image)}
                  className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-lg bg-red-600 px-2.5 py-2 text-xs font-bold text-white transition hover:bg-red-500 disabled:opacity-50"
                >
                  <Trash2 size={14} />

                  {deletingImageId === image.id
                    ? "Eliminando..."
                    : "Eliminar"}
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      <ProductImageUploader
        onFilesSelected={(files) => {
          const newFiles = Array.from(files);

          setSelectedFiles((current) => [
            ...current,
            ...newFiles,
          ]);
        }}
      />

      {selectedFiles.length > 0 && (
        <section className="rounded-2xl border border-violet-500/20 bg-violet-500/5 p-6">
          <h2 className="text-xl font-bold">
            Nuevas fotografías
          </h2>

          <p className="mt-1 text-sm text-white/50">
            Estas fotografías se agregarán cuando guardes el producto.
          </p>

          <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
            {selectedFiles.map((file, index) => (
              <div
                key={`${file.name}-${file.size}-${index}`}
                className="relative"
              >
                <img
                  src={previewUrls[index]}
                  alt={file.name}
                  className="aspect-square w-full rounded-xl border border-white/10 object-cover"
                />

                <button
                  type="button"
                  onClick={() => {
                    setSelectedFiles((current) =>
                      current.filter((_, i) => i !== index)
                    );
                  }}
                  className="absolute bottom-2 right-2 rounded-lg bg-red-600 p-2 text-white transition hover:bg-red-500"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      <button
        type="submit"
        disabled={loading}
        className="rounded-xl bg-violet-600 px-8 py-4 font-bold transition hover:bg-violet-500 disabled:opacity-50"
      >
        {loading
          ? "Guardando..."
          : editing
            ? "Guardar cambios"
            : "Guardar producto"}
      </button>
    </form>
  );
}