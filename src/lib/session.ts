import { createClient } from "@/utils/supabase/server";
import { FormError } from "@/lib/form";
import { roleOf } from "@/lib/auth";

export async function getSession() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return { supabase, user, role: roleOf(user) };
}

/** For actions that touch money: the ledger is owner-only, not just hidden in the nav. */
export async function requireOwner() {
  const session = await getSession();
  if (session.role !== "owner") throw new FormError("Only the farm owner can do this");
  return session;
}
