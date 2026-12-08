import Link from "next/link";
import { AccountSection } from "@/features/account/components/AccountSection";
import { AccountForm } from "@/features/account/components/AccountForm";
import { removeFavorite } from "@/features/account/services/account-actions";
import { accountSession } from "@/features/account/services/session";

export default async function FavoritesPage() {
  const { db, user } = await accountSession("favorites");
  const { data, error } = await db
    .from("favorites")
    .select("product_id,products(name,price)")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });
  if (error) throw new Error("No se pudieron cargar los favoritos.");
  const favorites = data.map((row) => ({
    id: row.product_id,
    product: Array.isArray(row.products) ? row.products[0] : row.products,
  }));
  if (user.user_metadata.favorite_sort === "name")
    favorites.sort((a, b) =>
      (a.product?.name || "").localeCompare(b.product?.name || "", "es"),
    );
  return (
    <AccountSection title="Mis favoritos">
      <Link className="text-violet-300 underline" href="/productos">
        Ver catálogo
      </Link>
      {!favorites.length && (
        <p>
          Usá «Guardar favorito» en un producto del catálogo para verlo aquí.
        </p>
      )}
      {favorites.map(({ id, product }) => (
        <AccountForm
          key={id}
          action={removeFavorite.bind(null, id)}
          label="Quitar de favoritos"
        >
          <h2 className="font-bold">
            {product?.name || "Producto no disponible"}
          </h2>
          {product && <p>Q {Number(product.price).toFixed(2)}</p>}
        </AccountForm>
      ))}
    </AccountSection>
  );
}
