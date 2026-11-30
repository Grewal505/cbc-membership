import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { todayIST } from "@/lib/status";
import ConfirmForm from "@/app/admin/members/[id]/ConfirmForm";
import OfferForm from "./OfferForm";
import EventForm from "./EventForm";
import { deleteEvent, deleteOffer, toggleEvent, toggleOffer } from "./actions";

export const dynamic = "force-dynamic";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function fmtDate(iso: string) {
    return new Date(iso + "T00:00:00Z").toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        timeZone: "UTC",
    });
}

function Toggle({
                    action,
                    id,
                    active,
                }: {
    action: (formData: FormData) => void | Promise<void>;
    id: string;
    active: boolean;
}) {
    return (
        <form action={action}>
            <input type="hidden" name="id" value={id} />
            <input type="hidden" name="next" value={active ? "0" : "1"} />
            <button type="submit" className="rounded border border-neutral-300 px-3 py-1 text-sm">
                {active ? "Hide" : "Show"}
            </button>
        </form>
    );
}

export default async function OffersPage({
                                             searchParams,
                                         }: {
    searchParams: Promise<{
        offer?: string;
        event?: string;
        saved?: string;
        error?: string;
        t?: string;
    }>;
}) {
    await requireAdmin();
    const sp = await searchParams;
    const today = todayIST();
    const db = createAdminClient();

    const { data: partners } = await db
        .from("partners")
        .select("id, name")
        .order("name");
    const { data: benefits } = await db
        .from("benefits")
        .select("id, partner_id, title, description, terms, starts_on, expires_on, is_active, sort_order")
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: true });
    const { data: events } = await db
        .from("events")
        .select("id, title, description, event_date, start_time, venue, is_active")
        .order("event_date", { ascending: true });

    const nameOf = new Map<string, string>(
        (partners ?? []).map((p) => [p.id as string, p.name as string])
    );

    const editingOffer =
        sp.offer && UUID.test(sp.offer)
            ? benefits?.find((b) => b.id === sp.offer)
            : undefined;
    const editingEvent =
        sp.event && UUID.test(sp.event)
            ? events?.find((ev) => ev.id === sp.event)
            : undefined;

    return (
        <div className="space-y-10">
            <h1 className="text-2xl font-semibold">Offers and events</h1>

            {sp.saved && (
                <div className="rounded border border-green-300 bg-green-50 p-3 text-green-900">
                    {sp.saved === "deleted" ? "Deleted." : "Saved."}
                </div>
            )}
            {sp.error && (
                <div role="alert" className="rounded border border-red-300 bg-red-50 p-3 text-red-900">
                    Something went wrong. Please try again.
                </div>
            )}

            {/* ---------------- Offers ---------------- */}
            <section className="space-y-4">
                <div>
                    <h2 className="text-lg font-semibold">Member offers</h2>
                    <p className="text-sm text-neutral-600">
                        Shown on every Active member&apos;s page. Hide an offer to stop
                        showing it without losing it.
                    </p>
                </div>

                <div className="space-y-3">
                    {benefits?.map((b) => {
                        const ended = !!b.expires_on && b.expires_on < today;
                        const notStarted = !!b.starts_on && b.starts_on > today;
                        const live = b.is_active && !ended && !notStarted;
                        return (
                            <div key={b.id} className="rounded-lg bg-white p-4 shadow">
                                <div className="flex flex-wrap items-start justify-between gap-2">
                                    <div>
                                        <p className="text-sm text-neutral-500">
                                            {nameOf.get(b.partner_id) ?? "Unknown partner"}
                                        </p>
                                        <p className="text-lg font-semibold">{b.title}</p>
                                    </div>
                                    <span
                                        className={`rounded-full px-2 py-0.5 text-xs ${
                                            live
                                                ? "bg-green-100 text-green-900"
                                                : "bg-neutral-200 text-neutral-700"
                                        }`}
                                    >
                    {!b.is_active
                        ? "hidden"
                        : ended
                            ? "ended"
                            : notStarted
                                ? "not started"
                                : "live"}
                  </span>
                                </div>
                                {b.description && <p className="mt-1 text-sm">{b.description}</p>}
                                {b.terms && (
                                    <p className="mt-1 text-sm text-neutral-600">Terms: {b.terms}</p>
                                )}
                                {(b.starts_on || b.expires_on) && (
                                    <p className="mt-1 text-xs text-neutral-500">
                                        {b.starts_on ? `From ${fmtDate(b.starts_on)} ` : ""}
                                        {b.expires_on ? `Until ${fmtDate(b.expires_on)}` : ""}
                                    </p>
                                )}
                                <div className="mt-3 flex flex-wrap items-center gap-2">
                                    <Link
                                        href={`/admin/offers?offer=${b.id}`}
                                        className="rounded bg-green-800 px-3 py-1 text-sm text-white"
                                    >
                                        Edit
                                    </Link>
                                    <Toggle action={toggleOffer} id={b.id} active={b.is_active} />
                                    <ConfirmForm
                                        action={deleteOffer}
                                        id={b.id}
                                        label="Delete"
                                        danger
                                        message="Delete this offer permanently? Use Hide instead if you may want it back."
                                    />
                                </div>
                            </div>
                        );
                    })}
                    {benefits?.length === 0 && (
                        <p className="rounded-lg bg-white p-4 text-sm text-neutral-500 shadow">
                            No offers yet.
                        </p>
                    )}
                </div>

                <OfferForm
                    key={`offer-${editingOffer?.id ?? "new"}-${sp.t ?? ""}`}
                    partners={(partners ?? []).map((p) => p.name as string)}
                    offer={
                        editingOffer
                            ? {
                                id: editingOffer.id,
                                partner_name: nameOf.get(editingOffer.partner_id) ?? "",
                                title: editingOffer.title,
                                description: editingOffer.description,
                                terms: editingOffer.terms,
                                starts_on: editingOffer.starts_on,
                                expires_on: editingOffer.expires_on,
                                sort_order: editingOffer.sort_order,
                            }
                            : undefined
                    }
                />
            </section>

            {/* ---------------- Events ---------------- */}
            <section className="space-y-4">
                <div>
                    <h2 className="text-lg font-semibold">Events</h2>
                    <p className="text-sm text-neutral-600">
                        The next three upcoming events show on Active members&apos; pages.
                        Past events disappear on their own.
                    </p>
                </div>

                <div className="space-y-3">
                    {events?.map((ev) => {
                        const past = ev.event_date < today;
                        const live = ev.is_active && !past;
                        return (
                            <div key={ev.id} className="rounded-lg bg-white p-4 shadow">
                                <div className="flex flex-wrap items-start justify-between gap-2">
                                    <div>
                                        <p className="text-lg font-semibold">{ev.title}</p>
                                        <p className="text-sm text-neutral-600">
                                            {fmtDate(ev.event_date)}
                                            {ev.start_time ? ` · ${ev.start_time.slice(0, 5)}` : ""}
                                            {ev.venue ? ` · ${ev.venue}` : ""}
                                        </p>
                                    </div>
                                    <span
                                        className={`rounded-full px-2 py-0.5 text-xs ${
                                            live
                                                ? "bg-green-100 text-green-900"
                                                : "bg-neutral-200 text-neutral-700"
                                        }`}
                                    >
                    {!ev.is_active ? "hidden" : past ? "past" : "upcoming"}
                  </span>
                                </div>
                                {ev.description && <p className="mt-1 text-sm">{ev.description}</p>}
                                <div className="mt-3 flex flex-wrap items-center gap-2">
                                    <Link
                                        href={`/admin/offers?event=${ev.id}`}
                                        className="rounded bg-green-800 px-3 py-1 text-sm text-white"
                                    >
                                        Edit
                                    </Link>
                                    <Toggle action={toggleEvent} id={ev.id} active={ev.is_active} />
                                    <ConfirmForm
                                        action={deleteEvent}
                                        id={ev.id}
                                        label="Delete"
                                        danger
                                        message="Delete this event permanently?"
                                    />
                                </div>
                            </div>
                        );
                    })}
                    {events?.length === 0 && (
                        <p className="rounded-lg bg-white p-4 text-sm text-neutral-500 shadow">
                            No events yet.
                        </p>
                    )}
                </div>

                <EventForm
                    key={`event-${editingEvent?.id ?? "new"}-${sp.t ?? ""}`}
                    event={editingEvent}
                />
            </section>
        </div>
    );
}