"use client";

import { useActionState } from "react";
import { updateMember, type EditState } from "./actions";

type Member = {
    id: string;
    full_name: string;
    email: string;
    phone: string;
    status: string;
    activated_on: string;
    expires_on: string;
    display_name: string | null;
    tagline: string | null;
};

function Field({
                   id, label, type = "text", required = true, error, defaultValue, hint,
               }: {
    id: string; label: string; type?: string; required?: boolean;
    error?: string; defaultValue: string; hint?: string;
}) {
    return (
        <div>
            <label htmlFor={id} className="block text-sm font-medium">{label}</label>
            <input
                id={id}
                name={id}
                type={type}
                required={required}
                defaultValue={defaultValue}
                autoComplete="off"
                className="mt-1 w-full rounded border border-neutral-300 p-2"
            />
            {hint && <p className="mt-1 text-xs text-neutral-500">{hint}</p>}
            {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
        </div>
    );
}

export default function EditForm({ member }: { member: Member }) {
    const [state, formAction, pending] = useActionState<EditState, FormData>(
        updateMember,
        {}
    );
    const v = (k: keyof Member) => state.values?.[k] ?? (member[k] ?? "");
    const e = state.errors ?? {};

    return (
        <form action={formAction} className="space-y-4 rounded-lg bg-white p-6 shadow">
            <input type="hidden" name="id" value={member.id} />

            <Field id="full_name" label="Full name" defaultValue={v("full_name")} error={e.full_name} />
            <Field id="email" label="Email" type="email" defaultValue={v("email")} error={e.email} />
            <Field id="phone" label="Mobile number" type="tel" defaultValue={v("phone")} error={e.phone} />

            <div>
                <label htmlFor="status" className="block text-sm font-medium">Status</label>
                <select
                    id="status"
                    name="status"
                    defaultValue={v("status")}
                    className="mt-1 w-full rounded border border-neutral-300 p-2"
                >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                    <option value="suspended">Suspended</option>
                    <option value="expired">Expired</option>
                </select>
                <p className="mt-1 text-xs text-neutral-500">
                    An Active member is shown as Expired automatically once the expiry date passes.
                </p>
                {e.status && <p className="mt-1 text-sm text-red-600">{e.status}</p>}
            </div>

            <div className="grid grid-cols-2 gap-4">
                <Field id="activated_on" label="Valid from" type="date" defaultValue={v("activated_on")} error={e.activated_on} />
                <Field id="expires_on" label="Valid until" type="date" defaultValue={v("expires_on")} error={e.expires_on} />
            </div>

            <Field id="display_name" label="Display name (optional)" required={false}
                   defaultValue={v("display_name")} error={e.display_name}
                   hint="Shown on the public page instead of the full name." />
            <Field id="tagline" label="Tagline (optional)" required={false}
                   defaultValue={v("tagline")} error={e.tagline}
                   hint="Up to 160 characters, shown on the public page." />

            {e.form && <p className="text-sm text-red-600" role="alert">{e.form}</p>}

            <button
                type="submit"
                disabled={pending}
                className="w-full rounded bg-green-800 p-2 font-medium text-white disabled:opacity-60"
            >
                {pending ? "Saving..." : "Save changes"}
            </button>
        </form>
    );
}