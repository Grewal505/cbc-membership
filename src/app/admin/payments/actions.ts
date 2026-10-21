"use server";

import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function approveApplication(formData: FormData) {
    await requireAdmin();

    const id = String(formData.get("id") ?? "");
    const amount = Number(String(formData.get("amount") ?? "").trim());

    if (!UUID.test(id)) redirect("/admin/payments?error=invalid");
    if (!Number.isInteger(amount) || amount <= 0) {
        redirect("/admin/payments?error=amount");
    }

    const db = createAdminClient();
    const { data, error } = await db.rpc("approve_application", {
        p_application_id: id,
        p_amount_received: amount,
    });

    if (error || !data) {
        const msg = error?.message ?? "";
        let code = "failed";
        if (msg.includes("does not match")) code = "mismatch";
        else if (msg.includes("not awaiting")) code = "state";
        else if (error?.code === "23505") code = "duplicate";
        redirect(`/admin/payments?error=${code}`);
    }

    redirect(`/admin/members/${data}?created=1`);
}

export async function rejectApplication(formData: FormData) {
    await requireAdmin();

    const id = String(formData.get("id") ?? "");
    const reason = String(formData.get("reason") ?? "").trim().slice(0, 300);

    if (!UUID.test(id)) redirect("/admin/payments?error=invalid");
    if (reason.length < 3) redirect("/admin/payments?error=reason");

    const db = createAdminClient();
    const { data } = await db
        .from("applications")
        .update({
            status: "rejected",
            rejection_reason: reason,
            decided_at: new Date().toISOString(),
        })
        .eq("id", id)
        .in("status", ["awaiting_payment", "payment_submitted"])
        .select("id");

    if (!data?.length) redirect("/admin/payments?error=state");

    redirect("/admin/payments?done=rejected");
}