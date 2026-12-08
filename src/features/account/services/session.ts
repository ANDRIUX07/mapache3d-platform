import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function accountSession(section: string) {
  const db = await createSupabaseServerClient();
  const {
    data: { user },
  } = await db.auth.getUser();
  if (!user)
    redirect("/login?redirectTo=" + encodeURIComponent("/account/" + section));
  return { db, user };
}
