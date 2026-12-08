"use server";
import { revalidatePath } from "next/cache";
import { accountSession } from "./session";
import { updateProfileSchema, addressSchema } from "../schemas/account.schemas";

export async function saveProfile(form: FormData) {
  const { db, user } = await accountSession("profile");
  const result = updateProfileSchema.safeParse(Object.fromEntries(form));
  if (!result.success) return result.error.issues[0].message;
  const { first_name, last_name, phone, nit } = result.data;
  const { error } = await db
    .from("profiles")
    .update({ first_name, last_name, phone: phone || null, nit: nit || null })
    .eq("id", user.id)
    .select("id")
    .single();
  if (error) return "No se pudo guardar el perfil.";
  revalidatePath("/account");
  revalidatePath("/account/profile");
  return "Perfil actualizado.";
}

export async function saveAddress(id: string | null, form: FormData) {
  const { db, user } = await accountSession("addresses");
  const result = addressSchema.safeParse(Object.fromEntries(form));
  if (!result.success) return result.error.issues[0].message;
  const {
    label,
    recipient_name,
    phone,
    address_line_1,
    department,
    municipality,
    zone,
    delivery_references,
  } = result.data;
  const record = {
    label,
    recipient_name,
    phone,
    address_line_1,
    department,
    municipality,
    zone: zone || null,
    delivery_references: delivery_references || null,
  };
  const table = db.from("addresses");
  const query = id
    ? table.update(record).eq("id", id).eq("user_id", user.id)
    : table.insert({ ...record, user_id: user.id });
  const { error } = await query.select("id").single();
  if (error) return "No se pudo guardar la dirección.";
  revalidatePath("/account/addresses");
  return "Dirección guardada.";
}

export async function removeAddress(id: string) {
  const { db, user } = await accountSession("addresses");
  const { error } = await db
    .from("addresses")
    .delete()
    .eq("user_id", user.id)
    .eq("id", id)
    .select("id")
    .single();
  if (error) return "No se pudo eliminar la dirección.";
  revalidatePath("/account/addresses");
  return "Dirección eliminada.";
}

export async function savePreferences(form: FormData) {
  const { db } = await accountSession("settings");
  const sort = form.get("sort") === "name" ? "name" : "recent";
  const { error } = await db.auth.updateUser({ data: { favorite_sort: sort } });
  if (error) return "No se pudo guardar la preferencia.";
  revalidatePath("/account/settings");
  revalidatePath("/account/favorites");
  return "Preferencia guardada.";
}

export async function removeFavorite(productId: string) {
  const { db, user } = await accountSession("favorites");
  const { error } = await db
    .from("favorites")
    .delete()
    .eq("user_id", user.id)
    .eq("product_id", productId);
  if (error) return "No se pudo quitar el favorito.";
  revalidatePath("/account/favorites");
  return "Favorito eliminado.";
}
