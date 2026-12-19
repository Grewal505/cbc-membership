"use client";

import Link from "next/link";
import { useActionState } from "react";
import { saveResource } from "./actions";
import type { FormState } from "../offers/actions";

type Resource = {
    id: string;
    title: string;
    description: string | null;
    url: string;
    button_label: string;
    made_by: string | null;
    sort_order: number;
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

export default function ResourceForm({ item }: { item?: Resource }) {
    const [state, formAction, pending] = useActionState<FormState, FormData>(
        saveResource,
        {}
    );
    const e = state.errors ?? {};
    const v = (k: keyof Resource, fallback = "") =>
        state.values?.[k] ?? String(item?.[k] ?? fallback);

    return (
        <form action={formAction} className="space-y-4 rounded-lg bg-white p-6 shadow">
            <h3 className="font-semibold">{item ? "Edit download" : "Add download"}</h3>
            <input type="hidden" name="id" value={item?.id ?? ""} />

            <Field id="title" label="Title" defaultValue={v("title")} error={e.title}
                   placeholder="Study Planner" />
            <Field id="description" label="Details (optional)" multiline
                   defaultValue={v("description")} error={e.description}
                   hint="Shown when the member taps the card. Say what it is and how to install it." />
            <Field id="url" label="Link" type="url" defaultValue={v("url")}
                   error={e.url} placeholder="https://"
                   hint="Must start with https://. Open the link yourself first and check it." />

            <div className="grid grid-cols-2 gap-4">
                <Field id="button_label" label="Button text" defaultValue={v("button_label", "Download")}
                       error={e.button_label} />
                <Field id="sort_order" label="Order" type="number"
                       defaultValue={v("sort_order", "10")} error={e.sort_order}
                       hint="Lower numbers show first." />
            </div>

            <Field id="made_by" label="Made by (optional)" defaultValue={v("made_by")}
                   error={e.made_by}
                   hint="Only credit someone who agreed to be named." />

            {e.form && <p className="text-sm text-red-600" role="alert">{e.form}</p>}

            <div className="flex items-center gap-4">
                <button type="submit" disabled={pending}
                        className="rounded bg-green-800 px-4 py-2 font-medium text-white disabled:opacity-60">
                    {pending ? "Saving..." : item ? "Save changes" : "Add download"}
                </button>
                {item && <Link href="/admin/downloads" className="underline">Cancel</Link>}
            </div>
        </form>
    );
}
