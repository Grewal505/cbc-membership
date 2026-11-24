"use server";

import { redirect } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { joinSchema } from "@/lib/validation";
import { ACCENTS } from "../m/[token]/accents";

export type JoinState = {
    errors?: Record<string, string>;
    values?: Record<string, string>;
};

const GENERIC =
    "We couldn't start an application with these details. If you are already a member, or have an application waiting, please contact CBC.";
const MAX_PER_HOUR = 40;

export async function submitApplication(
    _prev: JoinState,
    formData: FormData
): Promise<JoinState> {
    const values = {
        full_name: String(formData.get("full_name") ?? ""),
        email: String(formData.get("email") ?? ""),
        phone: String(formData.get("phone") ?? ""),
        consent: String(formData.get("consent") ?? ""),
        skin: String(formData.get("skin") ?? "mint"),
    };

    // Trap field: real people never fill this hidden input.
    if (String(formData.get("website") ?? "") !== "") {
        return { errors: { form: "Something went wrong. Please try again." }, values };
    }

    const parsed = joinSchema.safeParse(values);
    if (!parsed.success) {
        const errors: Record<string, string> = {};
        for (const issue of parsed.error.issues) {
            const key = String(issue.path[0]);
            if (!errors[key]) errors[key] = issue.message;
        }
        return { errors, values };
    }

    const { full_name, email, phone } = parsed.data;
    const skin = ACCENTS.some((a) => a.id === values.skin) ? values.skin : "mint";
    const likeEmail = email.replace(/[\\%_]/g, (c) => "\\" + c);
    const db = createAdminClient();

    // Close applications whose payment window has passed.
    await db
        .from("applications")
        .update({ status: "expired" })
        .eq("status", "awaiting_payment")
        .lt("expires_at", new Date().toISOString());

    // Safety valve against floods of fake applications.
    const since = new Date(Date.now() - 60 * 60 * 1000).toISOString();
    const { count } = await db
        .from("applications")
        .select("*", { count: "exact", head: true })
        .gte("created_at", since);
    if ((count ?? 0) >= MAX_PER_HOUR) {
        return {
            errors: {
                form: "We're getting a lot of sign-ups right now. Please try again in a little while.",
            },
            values,
        };
    }

    // Already a member?
    const { data: byEmail } = await db
        .from("members")
        .select("id")
        .ilike("email", likeEmail)
        .limit(1);
    const { data: byPhone } = await db
        .from("members")
        .select("id")
        .eq("phone", phone)
        .limit(1);
    if (byEmail?.length || byPhone?.length) {
        return { errors: { form: GENERIC }, values };
    }

    const { data: plan } = await db
        .from("membership_plans")
        .select("id, price_inr, duration_months")
        .eq("is_default", true)
        .maybeSingle();
    if (!plan) {
        return { errors: { form: "Joining is unavailable right now." }, values };
    }

    for (let attempt = 0; attempt < 3; attempt++) {
        const { data, error } = await db
            .from("applications")
            .insert({
                full_name,
                email,
                phone,
                skin,
                plan_id: plan.id,
                amount_inr: plan.price_inr,
                duration_months: plan.duration_months,
            })
            .select("access_token")
            .single();

        if (data) redirect(`/join/pay/${data.access_token}`);

        if (error?.code === "23505") {
            // Extremely rare clash on the reference code: try again.
            if (error.message.includes("reference")) continue;

            // Same person already has an open application: send them back to it.
            const { data: open } = await db
                .from("applications")
                .select("access_token")
                .eq("phone", phone)
                .ilike("email", likeEmail)
                .in("status", ["awaiting_payment", "payment_submitted"])
                .limit(1);
            if (open?.length) redirect(`/join/pay/${open[0].access_token}`);

            return { errors: { form: GENERIC }, values };
        }
        break;
    }

    return {
        errors: { form: "Could not start your application. Please try again." },
        values,
    };
}