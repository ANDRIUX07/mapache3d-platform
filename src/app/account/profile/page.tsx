import {
  AccountSection,
  Field,
} from "@/features/account/components/AccountSection";
import { AccountForm } from "@/features/account/components/AccountForm";
import { saveProfile } from "@/features/account/services/account-actions";
import { accountSession } from "@/features/account/services/session";

export default async function ProfilePage() {
  const { db, user } = await accountSession("profile");
  const { data, error } = await db
    .from("profiles")
    .select("first_name,last_name,phone,nit")
    .eq("id", user.id)
    .single();
  if (error) throw new Error("No se pudo cargar el perfil.");
  return (
    <AccountSection title="Mi perfil">
      <p>{user.email}</p>
      <AccountForm action={saveProfile} label="Guardar perfil">
        <Field
          name="first_name"
          label="Nombre"
          value={data.first_name}
          required
        />
        <Field
          name="last_name"
          label="Apellido"
          value={data.last_name}
          required
        />
        <Field name="phone" label="Teléfono" value={data.phone} />
        <Field name="nit" label="NIT" value={data.nit} />
      </AccountForm>
    </AccountSection>
  );
}
