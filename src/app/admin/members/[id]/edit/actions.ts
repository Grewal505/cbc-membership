"use server";

import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { editSchema } from "@/lib/validation";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type EditState = {
    errors?: Record<string, string>;
    values?: Record<string, string>;
};

export async function updateMember(
    _prev: EditState,
    formData: FormData
): Promise<EditState> {
    await requireAdmin();

    const id = String(formData.get("id") ?? "");
    if (!UUID.test(id)) return { errors: { form: "Invalid member." } };

    const keys = [
        "full_name", "email", "phone", "status",
        "activated_on", "expires_on", "display_name", "tagline",
    ];
    const values: Record<string, string> = {};
    for (const k of keys) values[k] = String(formData.get(k) ?? "");

    const parsed = editSchema.safeParse(values);
    if (!parsed.success) {
        const errors: Record<string, string> = {};
        for (const issue of parsed.error.issues) {
            const key = String(issue.path[0]);
            if (!errors[key]) errors[key] = issue.message;
        }
        return { errors, values };
    }

    const db = createAdminClient();
    const { error } = await db.from("members").update(parsed.data).eq("id", id);

    if (error) {
        if (error.code === "23505") {
            if (error.message.includes("members_email_unique")) {
                return { errors: { email: "Another member already uses this email." }, values };
            }
            if (error.message.includes("members_phone_unique")) {
                return { errors: { phone: "Another member already uses this mobile number." }, values };
            }
        }
        return { errors: { form: "Could not save changes. Please try again." }, values };
    }

    redirect(`/admin/members/${id}?saved=1`);
}