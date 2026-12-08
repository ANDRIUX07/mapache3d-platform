import { AccountSection } from "@/features/account/components/AccountSection";
import { AccountForm } from "@/features/account/components/AccountForm";
import { savePreferences } from "@/features/account/services/account-actions";
import { accountSession } from "@/features/account/services/session";

export default async function SettingsPage() {
  const { user } = await accountSession("settings");
  return (
    <AccountSection title="Configuración">
      <AccountForm action={savePreferences} label="Guardar preferencia">
        <label className="block">
          Orden de mis favoritos{" "}
          <select
            name="sort"
            className="rounded-lg bg-zinc-900 p-2"
            defaultValue={user.user_metadata.favorite_sort || "recent"}
          >
            <option value="recent">Últimos guardados primero</option>
            <option value="name">Nombre de producto (A–Z)</option>
          </select>
        </label>
      </AccountForm>
    </AccountSection>
  );
}
