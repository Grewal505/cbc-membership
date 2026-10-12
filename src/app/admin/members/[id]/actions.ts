"use server";

import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function setArchived(formData: FormData, archived: boolean) {
    await requireAdmin();
    const id = String(formData.get("id") ?? "");
    if (!UUID.test(id)) redirect("/admin/members");

    const db = createAdminClient();
    await db
        .from("members")
        .update({ archived_at: archived ? new Date().toISOString() : null })
        .eq("id", id);

    redirect(`/admin/members/${id}`);
}

export async function archiveMember(formData: FormData) {
    await setArchived(formData, true);
}

export async function restoreMember(formData: FormData) {
    await setArchived(formData, false);
}