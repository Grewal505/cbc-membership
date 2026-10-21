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
                    className="mt-1 w-full rounded border-2 border-[#7dffc4]/30 bg-[#031a11] p-3 font-mono tracking-widest text-[#e9fff5] outline-offset-2 focus:border-[#7dffc4] focus:outline-2 focus:outline-[#7dffc4]"
                />
                <p className="mt-1 text-xs text-[#e9fff5]/70">
                    You&apos;ll find it in your UPI app under the payment details, often
                    labelled UTR, UPI Ref or Transaction ID.
                </p>
                {state.error && (
                    <p className="mt-1 text-sm text-[#ff7a6b]" role="alert">
                        {state.error}
                    </p>
                )}
            </div>
            <button
                type="submit"
                disabled={pending}
                className="w-full rounded bg-[#7dffc4] p-3 font-bold text-[#031a11] disabled:opacity-60"
            >
                {pending ? "Submitting..." : "Submit payment details"}
            </button>
        </form>
    );
}