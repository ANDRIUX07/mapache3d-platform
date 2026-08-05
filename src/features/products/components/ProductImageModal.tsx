"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Images,
  X,
  ZoomIn,
} from "lucide-react";

type ProductImage = {
  id?: string;
  image_url: string;
  alt_text?: string | null;
  sort_order?: number | null;
};

type ProductImageModalProps = {
  isOpen: boolean;
  images: ProductImage[];
  productName: string;
  onClose: () => void;
};

export function ProductImageModal({
  isOpen,
  images,
  productName,
  onClose,
}: ProductImageModalProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);

  const totalImages = images.length;
  const currentImage = images[selectedIndex];

  function previousImage() {
    setSelectedIndex((current) =>
      current === 0 ? totalImages - 1 : current - 1
    );
  }

  function nextImage() {
    setSelectedIndex((current) =>
      current === totalImages - 1 ? 0 : current + 1
    );
  }

  useEffect(() => {
    if (!isOpen) return;

    setSelectedIndex(0);

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }

      if (event.key === "ArrowLeft" && totalImages > 1) {
        setSelectedIndex((current) =>
          current === 0 ? totalImages - 1 : current - 1
        );
      }

      if (event.key === "ArrowRight" && totalImages > 1) {
        setSelectedIndex((current) =>
          current === totalImages - 1 ? 0 : current + 1
        );
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [isOpen, onClose, totalImages]);

  if (!isOpen || !currentImage) return null;

  return (
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label={`Galería de ${productName}`}
      onMouseDown={onClose}
    >
      <div
        className="relative flex max-h-[94vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl border border-violet-400/25 bg-[#09090f] shadow-2xl shadow-violet-950/50"
        onMouseDown={(event) => event.stopPropagation()}
      >
        {/* Encabezado */}
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div className="min-w-0">
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-violet-300">
              <ZoomIn size={15} />
              Vista ampliada
            </p>

            <h2 className="mt-1 truncate text-lg font-black text-white sm:text-xl">
              {productName}
            </h2>
          </div>

          <div className="flex items-center gap-3">
            {totalImages > 1 && (
              <div className="hidden items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-bold text-white/60 sm:flex">
                <Images size={14} />
                {selectedIndex + 1} / {totalImages}
              </div>
            )}

            <button
              type="button"
              onClick={onClose}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white/70 transition hover:border-violet-400/40 hover:bg-violet-500/20 hover:text-white"
              aria-label="Cerrar galería"
            >
              <X size={22} />
            </button>
          </div>
        </div>

        {/* Imagen principal */}
        <div className="relative flex min-h-[350px] flex-1 items-center justify-center bg-[radial-gradient(circle_at_center,rgba(124,58,237,0.14),transparent_65%)] p-4 sm:min-h-[500px] sm:p-8">
          <div className="relative h-[60vh] max-h-[650px] w-full">
            <Image
              src={currentImage.image_url}
              alt={currentImage.alt_text || productName}
              fill
              sizes="(max-width: 768px) 95vw, 900px"
              className="object-contain"
              priority
            />
          </div>

          {/* Flecha izquierda */}
          {totalImages > 1 && (
            <button
              type="button"
              onClick={previousImage}
              className="absolute left-3 top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-black/60 text-white shadow-xl backdrop-blur-md transition hover:border-violet-400/60 hover:bg-violet-600/70 sm:left-6 sm:h-14 sm:w-14"
              aria-label="Imagen anterior"
            >
              <ChevronLeft size={28} />
            </button>
          )}

          {/* Flecha derecha */}
          {totalImages > 1 && (
            <button
              type="button"
              onClick={nextImage}
              className="absolute right-3 top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-black/60 text-white shadow-xl backdrop-blur-md transition hover:border-violet-400/60 hover:bg-violet-600/70 sm:right-6 sm:h-14 sm:w-14"
              aria-label="Imagen siguiente"
            >
              <ChevronRight size={28} />
            </button>
          )}

          {/* Contador móvil */}
          {totalImages > 1 && (
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full border border-white/10 bg-black/70 px-3 py-1 text-xs font-bold text-white/70 backdrop-blur-md sm:hidden">
              {selectedIndex + 1} / {totalImages}
            </div>
          )}
        </div>

        {/* Miniaturas */}
        {totalImages > 1 && (
          <div className="border-t border-white/10 bg-black/30 px-4 py-4">
            <div className="mx-auto flex max-w-full justify-start gap-3 overflow-x-auto pb-1 sm:justify-center">
              {images.map((image, index) => {
                const selected = index === selectedIndex;

                return (
                  <button
                    key={image.id ?? `${image.image_url}-${index}`}
                    type="button"
                    onClick={() => setSelectedIndex(index)}
                    className={`relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border-2 transition sm:h-20 sm:w-20 ${
                      selected
                        ? "border-violet-400 shadow-lg shadow-violet-500/25"
                        : "border-white/10 opacity-60 hover:border-white/30 hover:opacity-100"
                    }`}
                    aria-label={`Ver imagen ${index + 1}`}
                  >
                    <Image
                      src={image.image_url}
                      alt={image.alt_text || `${productName} ${index + 1}`}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="border-t border-white/10 px-5 py-3 text-center">
          <p className="text-xs text-white/40">
            {totalImages > 1
              ? "Usa las flechas, las miniaturas o ← → para navegar. ESC para cerrar."
              : "Presiona ESC o haz clic fuera de la imagen para cerrar."}
          </p>
        </div>
      </div>
    </div>
  );
}