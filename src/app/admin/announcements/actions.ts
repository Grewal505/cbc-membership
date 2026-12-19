"use server";

import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { announcementSchema } from "@/lib/announcements";
import type { FormState } from "../offers/actions";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function saveAnnouncement(
    _prev: FormState,
    formData: FormData
): Promise<FormState> {
    await requireAdmin();

    const keys = ["id", "title", "body", "link_url", "link_label", "expires_on"];
    const values: Record<string, string> = {};
    for (const k of keys) values[k] = String(formData.get(k) ?? "");

    const parsed = announcementSchema.safeParse(values);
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
        return { errors: { form: "Invalid announcement." }, values };
    }

    const db = createAdminClient();
    const { error } = id
        ? await db.from("announcements").update(parsed.data).eq("id", id)
        : await db.from("announcements").insert(parsed.data);

    if (error) {
        return { errors: { form: "Could not save. Please try again." }, values };
    }

    redirect(`/admin/announcements?saved=1&t=${Date.now()}`);
}

export async function toggleAnnouncement(formData: FormData) {
    await requireAdmin();
    const id = String(formData.get("id") ?? "");
    if (!UUID.test(id)) redirect("/admin/announcements?error=1");

    const next = formData.get("next") === "1";
    await createAdminClient()
        .from("announcements")
        .update({ is_active: next })
        .eq("id", id);
    redirect("/admin/announcements");
}

export async function deleteAnnouncement(formData: FormData) {
    await requireAdmin();
    const id = String(formData.get("id") ?? "");
    if (!UUID.test(id)) redirect("/admin/announcements?error=1");

    await createAdminClient().from("announcements").delete().eq("id", id);
    redirect("/admin/announcements?deleted=1");
}