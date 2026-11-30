"use client";

import Link from "next/link";
import { useActionState } from "react";
import { saveEvent, type FormState } from "./actions";

type EventRow = {
    id: string;
    title: string;
    description: string | null;
    event_date: string;
    start_time: string | null;
    venue: string | null;
};

const box = "mt-1 w-full rounded border border-neutral-300 p-2";

function Field({
                   id, label, error, defaultValue, hint, type = "text", multiline = false,
                   placeholder,
               }: {
    id: string; label: string; error?: string; defaultValue: string;
    hint?: string; type?: string; multiline?: boolean; placeholder?: string;
}) {
    return (
        <div>
            <label htmlFor={id} className="block text-sm font-medium">{label}</label>
            {multiline ? (
                <textarea id={id} name={id} rows={2} defaultValue={defaultValue}
                          placeholder={placeholder} className={box} />
            ) : (
                <input id={id} name={id} type={type} defaultValue={defaultValue}
                       placeholder={placeholder} autoComplete="off" className={box} />
            )}
            {hint && <p className="mt-1 text-xs text-neutral-500">{hint}</p>}
            {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
        </div>
    );
}

export default function EventForm({ event }: { event?: EventRow }) {
    const [state, formAction, pending] = useActionState<FormState, FormData>(
        saveEvent,
        {}
    );
    const e = state.errors ?? {};
    const v = (k: keyof EventRow) =>
        state.values?.[k] ??
        (k === "start_time"
            ? (event?.start_time ?? "").slice(0, 5)
            : String(event?.[k] ?? ""));

    return (
        <form action={formAction} className="space-y-4 rounded-lg bg-white p-6 shadow">
            <h3 className="font-semibold">{event ? "Edit event" : "Add event"}</h3>
            <input type="hidden" name="id" value={event?.id ?? ""} />

            <Field id="title" label="Event name" defaultValue={v("title")}
                   error={e.title} placeholder="Open Mic" />
            <Field id="description" label="Details (optional)" multiline
                   defaultValue={v("description")} error={e.description} />

            <div className="grid grid-cols-2 gap-4">
                <Field id="event_date" label="Date" type="date"
                       defaultValue={v("event_date")} error={e.event_date} />
                <Field id="start_time" label="Start time (optional)" type="time"
                       defaultValue={v("start_time")} error={e.start_time} />
            </div>

            <Field id="venue" label="Venue (optional)" defaultValue={v("venue")}
                   error={e.venue} />

            {e.form && <p className="text-sm text-red-600" role="alert">{e.form}</p>}

            <div className="flex items-center gap-4">
                <button type="submit" disabled={pending}
                        className="rounded bg-green-800 px-4 py-2 font-medium text-white disabled:opacity-60">
                    {pending ? "Saving..." : event ? "Save changes" : "Add event"}
                </button>
                {event && <Link href="/admin/offers" className="underline">Cancel</Link>}
            </div>
        </form>
    );
}