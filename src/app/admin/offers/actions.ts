"use server";

import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { eventSchema, offerSchema } from "@/lib/offers";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type FormState = {
    errors?: Record<string, string>;
    values?: Record<string, string>;
};

function readValues(formData: FormData, keys: string[]) {
    const values: Record<string, string> = {};
    for (const k of keys) values[k] = String(formData.get(k) ?? "");
    return values;
}

function collectErrors(issues: { path: PropertyKey[]; message: string }[]) {
    const errors: Record<string, string> = {};
    for (const issue of issues) {
        const key = String(issue.path[0] ?? "form");
        if (!errors[key]) errors[key] = issue.message;
    }
    return errors;
}

function idFrom(formData: FormData) {
    const id = String(formData.get("id") ?? "");
    return UUID.test(id) ? id : null;
}

type Db = ReturnType<typeof createAdminClient>;

async function findOrCreatePartner(db: Db, name: string) {
    const like = name.replace(/[\\%_]/g, (c) => "\\" + c);

    const { data: found } = await db
        .from("partners")
        .select("id")
        .ilike("name", like)
        .limit(1);
    if (found?.length) return found[0].id as string;

    const { data: created, error } = await db
        .from("partners")
        .insert({ name })
        .select("id")
        .single();
    if (created) return created.id as string;

    if (error?.code === "23505") {
        const { data: again } = await db
            .from("partners")
            .select("id")
            .ilike("name", like)
            .limit(1);
        if (again?.length) return again[0].id as string;
    }
    return null;
}

/* ---------- Offers ---------- */

export async function saveOffer(
    _prev: FormState,
    formData: FormData
): Promise<FormState> {
    await requireAdmin();

    const values = readValues(formData, [
        "id", "partner_name", "title", "description", "terms",
        "starts_on", "expires_on", "sort_order",
    ]);

    const parsed = offerSchema.safeParse(values);
    if (!parsed.success) {
        return { errors: collectErrors(parsed.error.issues), values };
    }

    const id = values.id;
    if (id && !UUID.test(id)) {
        return { errors: { form: "Invalid offer." }, values };
    }

    const db = createAdminClient();
    const partnerId = await findOrCreatePartner(db, parsed.data.partner_name);
    if (!partnerId) {
        return { errors: { form: "Could not save the partner. Please try again." }, values };
    }

    const d = parsed.data;
    const row = {
        partner_id: partnerId,
        title: d.title,
        description: d.description,
        terms: d.terms,
        starts_on: d.starts_on,
        expires_on: d.expires_on,
        sort_order: d.sort_order,
    };

    const { error } = id
        ? await db.from("benefits").update(row).eq("id", id)
        : await db.from("benefits").insert(row);

    if (error) {
        return { errors: { form: "Could not save the offer. Please try again." }, values };
    }

    redirect(`/admin/offers?saved=offer&t=${Date.now()}`);
}

export async function toggleOffer(formData: FormData) {
    await requireAdmin();
    const id = idFrom(formData);
    if (!id) redirect("/admin/offers?error=invalid");

    const next = formData.get("next") === "1";
    await createAdminClient().from("benefits").update({ is_active: next }).eq("id", id);
    redirect("/admin/offers");
}

export async function deleteOffer(formData: FormData) {
    await requireAdmin();
    const id = idFrom(formData);
    if (!id) redirect("/admin/offers?error=invalid");

    await createAdminClient().from("benefits").delete().eq("id", id);
    redirect("/admin/offers?saved=deleted");
}

/* ---------- Events ---------- */

export async function saveEvent(
    _prev: FormState,
    formData: FormData
): Promise<FormState> {
    await requireAdmin();

    const values = readValues(formData, [
        "id", "title", "description", "event_date", "start_time", "venue",
    ]);

    const parsed = eventSchema.safeParse(values);
    if (!parsed.success) {
        return { errors: collectErrors(parsed.error.issues), values };
    }

    const id = values.id;
    if (id && !UUID.test(id)) {
        return { errors: { form: "Invalid event." }, values };
    }

    const d = parsed.data;
    const row = {
        title: d.title,
        description: d.description,
        event_date: d.event_date,
        start_time: d.start_time,
        venue: d.venue,
    };

    const db = createAdminClient();
    const { error } = id
        ? await db.from("events").update(row).eq("id", id)
        : await db.from("events").insert(row);

    if (error) {
        return { errors: { form: "Could not save the event. Please try again." }, values };
    }

    redirect(`/admin/offers?saved=event&t=${Date.now()}`);
}

export async function toggleEvent(formData: FormData) {
    await requireAdmin();
    const id = idFrom(formData);
    if (!id) redirect("/admin/offers?error=invalid");

    const next = formData.get("next") === "1";
    await createAdminClient().from("events").update({ is_active: next }).eq("id", id);
    redirect("/admin/offers");
}

export async function deleteEvent(formData: FormData) {
    await requireAdmin();
    const id = idFrom(formData);
    if (!id) redirect("/admin/offers?error=invalid");

    await createAdminClient().from("events").delete().eq("id", id);
    redirect("/admin/offers?saved=deleted");
}