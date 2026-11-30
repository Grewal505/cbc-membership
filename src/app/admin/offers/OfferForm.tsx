"use client";

import Link from "next/link";
import { useActionState } from "react";
import { saveOffer, type FormState } from "./actions";

type Offer = {
    id: string;
    partner_name: string;
    title: string;
    description: string | null;
    terms: string | null;
    starts_on: string | null;
    expires_on: string | null;
    sort_order: number;
};

const box = "mt-1 w-full rounded border border-neutral-300 p-2";

function Field({
                   id, label, error, defaultValue, hint, type = "text", multiline = false,
                   list, placeholder,
               }: {
    id: string; label: string; error?: string; defaultValue: string;
    hint?: string; type?: string; multiline?: boolean; list?: string;
    placeholder?: string;
}) {
    return (
        <div>
            <label htmlFor={id} className="block text-sm font-medium">{label}</label>
            {multiline ? (
                <textarea id={id} name={id} rows={2} defaultValue={defaultValue}
                          placeholder={placeholder} className={box} />
            ) : (
                <input id={id} name={id} type={type} defaultValue={defaultValue}
                       placeholder={placeholder} list={list} autoComplete="off" className={box} />
            )}
            {hint && <p className="mt-1 text-xs text-neutral-500">{hint}</p>}
            {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
        </div>
    );
}

export default function OfferForm({
                                      offer,
                                      partners,
                                  }: {
    offer?: Offer;
    partners: string[];
}) {
    const [state, formAction, pending] = useActionState<FormState, FormData>(
        saveOffer,
        {}
    );
    const e = state.errors ?? {};
    const v = (k: keyof Offer, fallback = "") =>
        state.values?.[k] ?? String(offer?.[k] ?? fallback);

    return (
        <form action={formAction} className="space-y-4 rounded-lg bg-white p-6 shadow">
            <h3 className="font-semibold">{offer ? "Edit offer" : "Add offer"}</h3>
            <input type="hidden" name="id" value={offer?.id ?? ""} />

            <Field id="partner_name" label="Partner name" list="partner-list"
                   defaultValue={v("partner_name")} error={e.partner_name}
                   hint="Pick an existing partner or type a new one." />
            <datalist id="partner-list">
                {partners.map((p) => <option key={p} value={p} />)}
            </datalist>

            <Field id="title" label="Offer" defaultValue={v("title")} error={e.title}
                   placeholder="15% off" hint="Shown large on the member page." />
            <Field id="description" label="Details (optional)" multiline
                   defaultValue={v("description")} error={e.description} />
            <Field id="terms" label="Terms (optional)" multiline
                   defaultValue={v("terms")} error={e.terms}
                   placeholder="Minimum order value ₹1,000" />

            <div className="grid grid-cols-2 gap-4">
                <Field id="starts_on" label="Starts (optional)" type="date"
                       defaultValue={v("starts_on")} error={e.starts_on} />
                <Field id="expires_on" label="Ends (optional)" type="date"
                       defaultValue={v("expires_on")} error={e.expires_on} />
            </div>

            <Field id="sort_order" label="Order" type="number"
                   defaultValue={v("sort_order", "10")} error={e.sort_order}
                   hint="Lower numbers show first." />

            {e.form && <p className="text-sm text-red-600" role="alert">{e.form}</p>}

            <div className="flex items-center gap-4">
                <button type="submit" disabled={pending}
                        className="rounded bg-green-800 px-4 py-2 font-medium text-white disabled:opacity-60">
                    {pending ? "Saving..." : offer ? "Save changes" : "Add offer"}
                </button>
                {offer && <Link href="/admin/offers" className="underline">Cancel</Link>}
            </div>
        </form>
    );
}