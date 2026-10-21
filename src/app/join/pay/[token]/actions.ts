"use server";

import { redirect } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";

export type UtrState = { error?: string; value?: string };

const TOKEN = /^[A-Za-z0-9]{24}$/;

export async function submitUtr(
    _prev: UtrState,
    formData: FormData
): Promise<UtrState> {
    const token = String(formData.get("token") ?? "");
    const utr = String(formData.get("utr") ?? "").replace(/\s/g, "");

    if (!TOKEN.test(token)) return { error: "This link isn't valid." };
    if (!/^[0-9]{12}$/.test(utr)) {
        return {
            error: "Enter the 12-digit transaction ID (numbers only).",
            value: utr,
        };
    }

    const db = createAdminClient();
    const { data, error } = await db
        .from("applications")
        .update({
            status: "payment_submitted",
            utr,
            utr_submitted_at: new Date().toISOString(),
        })
        .eq("access_token", token)
        .eq("status", "awaiting_payment")
        .gt("expires_at", new Date().toISOString())
        .select("id");

    if (error) {
        if (error.code === "23505") {
            return {
                error:
                    "This transaction ID has already been used. Check it and try again, or contact CBC.",
                value: utr,
            };
        }
        return { error: "Could not save. Please try again.", value: utr };
    }
    if (!data?.length) {
        return {
            error: "This application can no longer accept payment details. Reload the page.",
            value: utr,
        };
    }

    redirect(`/join/pay/${token}`);
}