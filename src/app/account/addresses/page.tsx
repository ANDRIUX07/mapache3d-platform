import {
  AccountSection,
  Field,
} from "@/features/account/components/AccountSection";
import { AccountForm } from "@/features/account/components/AccountForm";
import {
  saveAddress,
  removeAddress,
} from "@/features/account/services/account-actions";
import { accountSession } from "@/features/account/services/session";
import type { CustomerAddress } from "@/features/account/types";

function AddressFields({ address }: { address?: CustomerAddress }) {
  return (
    <>
      <Field
        name="label"
        label="Nombre de la dirección"
        value={address?.label}
        required
      />
      <Field
        name="recipient_name"
        label="Quién recibe"
        value={address?.recipient_name}
        required
      />
      <Field name="phone" label="Teléfono" value={address?.phone} required />
      <Field
        name="address_line_1"
        label="Dirección"
        value={address?.address_line_1}
        required
      />
      <Field name="zone" label="Zona" value={address?.zone} />
      <Field
        name="department"
        label="Departamento"
        value={address?.department}
        required
      />
      <Field
        name="municipality"
        label="Municipio"
        value={address?.municipality}
        required
      />
      <Field
        name="delivery_references"
        label="Referencias de entrega"
        value={address?.delivery_references}
      />
    </>
  );
}
export default async function AddressesPage() {
  const { db, user } = await accountSession("addresses");
  const { data, error } = await db
    .from("addresses")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });
  if (error) throw new Error("No se pudieron cargar las direcciones.");
  return (
    <AccountSection title="Mis direcciones">
      {!data.length && <p>Todavía no guardaste una dirección.</p>}
      {data.map((address) => (
        <details
          key={address.id}
          className="rounded-xl border border-white/15 p-4"
        >
          <summary>
            {address.label} · {address.address_line_1}
          </summary>
          <AccountForm
            action={saveAddress.bind(null, address.id)}
            label="Guardar cambios"
          >
            <AddressFields address={address as CustomerAddress} />
          </AccountForm>
          <details>
            <summary>Eliminar dirección</summary>
            <AccountForm
              action={removeAddress.bind(null, address.id)}
              label="Confirmar eliminación"
            />
          </details>
        </details>
      ))}
      <h2>Nueva dirección</h2>
      <AccountForm
        action={saveAddress.bind(null, null)}
        label="Agregar dirección"
      >
        <AddressFields />
      </AccountForm>
    </AccountSection>
  );
}
