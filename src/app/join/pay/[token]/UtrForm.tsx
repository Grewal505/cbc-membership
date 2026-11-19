"use client";

import { useActionState } from "react";
import { submitUtr, type UtrState } from "./actions";

export default function UtrForm({ token }: { token: string }) {
    const [state, formAction, pending] = useActionState<UtrState, FormData>(
        submitUtr,
        {}
    );

    return (
        <form action={formAction} className="mt-3 space-y-3">
            <input type="hidden" name="token" value={token} />
            <div>
                <label htmlFor="utr" className="block text-sm font-medium">
                    12-digit UTR / transaction ID
                </label>
                <input
                    id="utr"
                    name="utr"
                    inputMode="numeric"
                    pattern="[0-9]{12}"
                    maxLength={12}
                    required
                    autoComplete="off"
                    defaultValue={state.value}
                    className="mt-1 w-full rounded border-2 border-[color:var(--pay-line)] bg-[color:var(--pay-bg)] p-3 font-mono tracking-widest text-[color:var(--pay-ink)] outline-offset-2 focus:border-[color:var(--pay-accent)] focus:outline-2 focus:outline-[color:var(--pay-accent)]"
                />
                <p className="mt-1 text-xs text-[color:var(--pay-muted)]">
                    You&apos;ll find it in your UPI app under the payment details, often
                    labelled UTR, UPI Ref or Transaction ID.
                </p>
                {state.error && (
                    <p className="mt-1 text-sm text-[color:var(--pay-bad)]" role="alert">
                        {state.error}
                    </p>
                )}
            </div>
            <button
                type="submit"
                disabled={pending}
                className="w-full rounded bg-[color:var(--pay-accent)] p-3 font-bold text-[color:var(--pay-on-accent)] disabled:opacity-60"
            >
                {pending ? "Submitting..." : "Submit payment details"}
            </button>
        </form>
    );
}