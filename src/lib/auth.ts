import type { User } from "@supabase/supabase-js";

export type Role = "owner" | "worker";

/**
 * Role comes from app_metadata only: users can edit their own user_metadata,
 * so trusting it would let a worker make themselves an owner.
 */
export function roleOf(user: User | null): Role {
  return user?.app_metadata?.role === "owner" ? "owner" : "worker";
}
