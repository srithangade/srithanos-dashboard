import { redirect } from "next/navigation";
import { createSupabaseAuthServerClient, isSupabaseAuthConfigured } from "@/lib/supabase/authServer";

export async function GET() {
  if (isSupabaseAuthConfigured()) {
    const supabase = await createSupabaseAuthServerClient();
    await supabase.auth.signOut();
  }
  redirect("/login");
}
