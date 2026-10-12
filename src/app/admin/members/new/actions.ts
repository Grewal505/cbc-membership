"use server";

import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { memberSchema } from "@/lib/validation";

export type CreateMemberState = {
    errors?: Partial<Record<"full_name" | "email" | "phone" | "form", string>>;
    values?: { full_name: string; email: string; phone: string };
};

export async function createMember(
    _prev: CreateMemberState,
    formData: FormData
): Promise<CreateMemberState> {
    await requireAdmin();

    const values = {
        full_name: String(formData.get("full_name") ?? ""),
        email: String(formData.get("email") ?? ""),
        phone: String(formData.get("phone") ?? ""),
    };

    const parsed = memberSchema.safeParse(values);
    if (!parsed.success) {
        const errors: NonNullable<CreateMemberState["errors"]> = {};
        for (const issue of parsed.error.issues) {
            const key = issue.path[0] as "full_name" | "email" | "phone";
            if (!errors[key]) errors[key] = issue.message;
        }
        return { errors, values };
    }

    const db = createAdminClient();

    const { data: plan } = await db
        .from("membership_plans")
        .select("id")
        .eq("is_default", true)
        .maybeSingle();

    const { data, error } = await db
        .from("members")
        .insert({ ...parsed.data, plan_id: plan?.id ?? null })
        .select("id")
        .single();

    if (error || !data) {
        if (error?.code === "23505") {
            const msg = error.message;
            if (msg.includes("members_email_unique")) {
                return { errors: { email: "A member with this email already exists." }, values };
            }
            if (msg.includes("members_phone_unique")) {
                return { errors: { phone: "A member with this mobile number already exists." }, values };
            }
        }
        return { errors: { form: "Could not create the member. Please try again." }, values };
    }

    redirect(`/admin/members/${data.id}?created=1`);
}