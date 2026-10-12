"use client";

import { useActionState } from "react";
import { createMember, type CreateMemberState } from "./actions";

function Field({
                   id, label, type = "text", error, defaultValue, autoComplete,
               }: {
    id: string; label: string; type?: string; error?: string;
    defaultValue?: string; autoComplete?: string;
}) {
    return (
        <div>
            <label htmlFor={id} className="block text-sm font-medium">{label}</label>
            <input
                id={id}
                name={id}
                type={type}
                required
                defaultValue={defaultValue}
                autoComplete={autoComplete}
                className="mt-1 w-full rounded border border-neutral-300 p-2"
            />
            {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
        </div>
    );
}

export default function NewMemberPage() {
    const [state, formAction, pending] = useActionState<CreateMemberState, FormData>(
        createMember,
        {}
    );

    return (
        <div className="max-w-md">
            <h1 className="text-2xl font-semibold">Add member</h1>
            <form action={formAction} className="mt-4 space-y-4 rounded-lg bg-white p-6 shadow">
                <Field id="full_name" label="Full name" error={state.errors?.full_name}
                       defaultValue={state.values?.full_name} autoComplete="off" />
                <Field id="email" label="Email" type="email" error={state.errors?.email}
                       defaultValue={state.values?.email} autoComplete="off" />
                <Field id="phone" label="Mobile number" type="tel" error={state.errors?.phone}
                       defaultValue={state.values?.phone} autoComplete="off" />

                {state.errors?.form && (
                    <p className="text-sm text-red-600" role="alert">{state.errors.form}</p>
                )}

                <button
                    type="submit"
                    disabled={pending}
                    className="w-full rounded bg-green-800 p-2 font-medium text-white disabled:opacity-60"
                >
                    {pending ? "Creating..." : "Create member"}
                </button>
            </form>
        </div>
    );
}