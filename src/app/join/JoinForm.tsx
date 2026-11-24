"use client";

import Link from "next/link";
import { useActionState } from "react";
import { submitApplication, type JoinState } from "./actions";
import { ACCENTS } from "../m/[token]/accents";

const inputClass =
    "mt-1 w-full rounded border-2 border-[#7dffc4]/30 bg-[#062a1b] p-3 text-[#e9fff5] outline-offset-2 focus:border-[#7dffc4] focus:outline-2 focus:outline-[#7dffc4]";

function Field({
                   id,
                   label,
                   type = "text",
                   error,
                   defaultValue,
                   autoComplete,
                   inputMode,
               }: {
    id: string;
    label: string;
    type?: string;
    error?: string;
    defaultValue?: string;
    autoComplete?: string;
    inputMode?: "numeric" | "email" | "text";
}) {
    return (
        <div>
            <label htmlFor={id} className="block text-sm font-medium">
                {label}
            </label>
            <input
                id={id}
                name={id}
                type={type}
                required
                defaultValue={defaultValue}
                autoComplete={autoComplete}
                inputMode={inputMode}
                className={inputClass}
            />
            {error && <p className="mt-1 text-sm text-[#ff7a6b]">{error}</p>}
        </div>
    );
}

export default function JoinForm() {
    const [state, formAction, pending] = useActionState<JoinState, FormData>(
        submitApplication,
        {}
    );
    const e = state.errors ?? {};
    const v = state.values ?? {};

    return (
        <form action={formAction} className="mt-8 space-y-5">
            <Field
                id="full_name"
                label="Full name"
                defaultValue={v.full_name}
                error={e.full_name}
                autoComplete="name"
            />
            <Field
                id="email"
                label="Email"
                type="email"
                defaultValue={v.email}
                error={e.email}
                autoComplete="email"
                inputMode="email"
            />
            <Field
                id="phone"
                label="Mobile number"
                type="tel"
                defaultValue={v.phone}
                error={e.phone}
                autoComplete="tel"
                inputMode="numeric"
            />

            <fieldset>
                <legend className="block text-sm font-medium">
                    Card color (optional)
                </legend>
                <p className="mt-1 text-xs text-[#e9fff5]/70">
                    Pick the look of your member page. CBC can change it later.
                </p>
                <div className="mt-3 flex flex-wrap gap-3">
                    {ACCENTS.map((a) => (
                        <label key={a.id} className="cursor-pointer">
                            <input
                                type="radio"
                                name="skin"
                                value={a.id}
                                defaultChecked={(v.skin ?? "mint") === a.id}
                                className="peer sr-only"
                            />
                            <span
                                className="block h-11 w-11 rounded-full border-2 border-transparent ring-offset-2 ring-offset-[#031a11] peer-checked:ring-2 peer-checked:ring-white peer-focus-visible:ring-2 peer-focus-visible:ring-[#7dffc4]"
                                style={{ background: `hsl(${a.hue} 95% 60%)` }}
                                title={a.label}
                            />
                            <span className="sr-only">{a.label}</span>
                        </label>
                    ))}
                </div>
            </fieldset>

            {/* Trap field for bots; hidden from people and screen readers */}
            <div aria-hidden="true" className="absolute left-[-9999px]">
                <label htmlFor="website">Website</label>
                <input id="website" name="website" tabIndex={-1} autoComplete="off" />
            </div>

            <div>
                <label className="flex items-start gap-3 text-sm leading-relaxed">
                    <input
                        type="checkbox"
                        name="consent"
                        defaultChecked={v.consent === "on"}
                        className="mt-1 h-5 w-5 accent-[#7dffc4]"
                    />
                    <span>
            I agree to the{" "}
                        <Link href="/privacy" target="_blank" className="underline underline-offset-4">
              privacy policy
            </Link>
            ,{" "}
                        <Link href="/terms" target="_blank" className="underline underline-offset-4">
              terms of use
            </Link>{" "}
                        and{" "}
                        <Link href="/refunds" target="_blank" className="underline underline-offset-4">
              refund policy
            </Link>
            , and I am 18 or over, or my parent or guardian has agreed.
          </span>
                </label>
                {e.consent && <p className="mt-1 text-sm text-[#ff7a6b]">{e.consent}</p>}
            </div>

            {e.form && (
                <p className="text-sm text-[#ff7a6b]" role="alert">
                    {e.form}
                </p>
            )}

            <button
                type="submit"
                disabled={pending}
                className="w-full rounded bg-[#7dffc4] p-3 font-bold text-[#031a11] disabled:opacity-60"
            >
                {pending ? "Starting..." : "Continue to payment"}
            </button>
        </form>
    );
}