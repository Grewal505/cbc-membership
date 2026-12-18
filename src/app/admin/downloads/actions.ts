"use server";

import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { resourceSchema } from "@/lib/resources";
import type { FormState } from "../offers/actions";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function saveResource(
    _prev: FormState,
    formData: FormData
): Promise<FormState> {
    await requireAdmin();

    const keys = [
        "id", "title", "description", "url", "button_label", "made_by", "sort_order",
    ];
    const values: Record<string, string> = {};
    for (const k of keys) values[k] = String(formData.get(k) ?? "");

    const parsed = resourceSchema.safeParse(values);
    if (!parsed.success) {
        const errors: Record<string, string> = {};
        for (const issue of parsed.error.issues) {
            const key = String(issue.path[0] ?? "form");
            if (!errors[key]) errors[key] = issue.message;
        }
        return { errors, values };
    }

    const id = values.id;
    if (id && !UUID.test(id)) {
        return { errors: { form: "Invalid item." }, values };
    }

    const db = createAdminClient();
    const { error } = id
        ? await db.from("resources").update(parsed.data).eq("id", id)
        : await db.from("resources").insert(parsed.data);

    if (error) {
        return {
            errors: { form: "Could not save. Please try again." },
            values,
        };
    }

    redirect(`/admin/downloads?saved=1&t=${Date.now()}`);
}

export async function toggleResource(formData: FormData) {
    await requireAdmin();
    const id = String(formData.get("id") ?? "");
    if (!UUID.test(id)) redirect("/admin/downloads?error=1");

    const next = formData.get("next") === "1";
    await createAdminClient()
        .from("resources")
        .update({ is_active: next })
        .eq("id", id);
    redirect("/admin/downloads");
}

export async function deleteResource(formData: FormData) {
    await requireAdmin();
    const id = String(formData.get("id") ?? "");
    if (!UUID.test(id)) redirect("/admin/downloads?error=1");

    await createAdminClient().from("resources").delete().eq("id", id);
    redirect("/admin/downloads?deleted=1");
}