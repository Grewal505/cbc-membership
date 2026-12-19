"use client";

import Link from "next/link";
import { useActionState } from "react";
import { saveAnnouncement } from "./actions";
import type { FormState } from "../offers/actions";

type Announcement = {
    id: string;
    title: string;
    body: string;
    link_url: string | null;
    link_label: string | null;
    expires_on: string | null;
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
                <textarea id={id} name={id} rows={4} defaultValue={defaultValue}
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

export default function AnnouncementForm({ item }: { item?: Announcement }) {
    const [state, formAction, pending] = useActionState<FormState, FormData>(
        saveAnnouncement,
        {}
    );
    const e = state.errors ?? {};
    const v = (k: keyof Announcement) =>
        state.values?.[k] ?? String(item?.[k] ?? "");

    return (
        <form action={formAction} className="space-y-4 rounded-lg bg-white p-6 shadow">
            <h3 className="font-semibold">
                {item ? "Edit announcement" : "New announcement"}
            </h3>
            <input type="hidden" name="id" value={item?.id ?? ""} />

            <Field id="title" label="Title" defaultValue={v("title")} error={e.title}
                   placeholder="Open Mic this Christmas" />
            <Field id="body" label="Message" multiline defaultValue={v("body")}
                   error={e.body} hint="Up to 500 characters. Line breaks are kept." />

            <div className="grid grid-cols-2 gap-4">
                <Field id="link_url" label="Link (optional)" type="url"
                       defaultValue={v("link_url")} error={e.link_url} placeholder="https://" />
                <Field id="link_label" label="Button text (optional)"
                       defaultValue={v("link_label")} error={e.link_label}
                       placeholder="Open" />
            </div>

            <Field id="expires_on" label="Show until (optional)" type="date"
                   defaultValue={v("expires_on")} error={e.expires_on}
                   hint="Leave empty to keep it up until you hide it." />

            {e.form && <p className="text-sm text-red-600" role="alert">{e.form}</p>}

            <div className="flex items-center gap-4">
                <button type="submit" disabled={pending}
                        className="rounded bg-green-800 px-4 py-2 font-medium text-white disabled:opacity-60">
                    {pending ? "Posting..." : item ? "Save changes" : "Post announcement"}
                </button>
                {item && <Link href="/admin/announcements" className="underline">Cancel</Link>}
            </div>
        </form>
    );
}