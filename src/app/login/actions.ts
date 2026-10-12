"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export type LoginState = { error?: string };

export async function login(
    _prev: LoginState,
    formData: FormData
): Promise<LoginState> {
    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "");

    if (!email || !password) {
        return { error: "Enter your email and password." };
    }

    const supabase = await createClient();
    const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
    });

    if (error || !data.user) {
        return { error: "Invalid email or password." };
    }

    const admin = createAdminClient();
    const { data: row } = await admin
        .from("admins")
        .select("user_id")
        .eq("user_id", data.user.id)
        .maybeSingle();

    if (!row) {
        await supabase.auth.signOut();
        return { error: "This account is not an administrator." };
    }

    redirect("/admin");
}

export async function logout() {
    const supabase = await createClient();
    await supabase.auth.signOut();
    redirect("/login");
}