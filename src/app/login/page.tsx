"use client";

import { useActionState } from "react";
import { login, type LoginState } from "./actions";

export default function LoginPage() {
    const [state, formAction, pending] = useActionState<LoginState, FormData>(
        login,
        {}
    );

    return (
        <main className="flex min-h-screen items-center justify-center bg-neutral-100 p-6">
            <form
                action={formAction}
                className="w-full max-w-sm space-y-4 rounded-lg bg-white p-6 shadow"
            >
                <h1 className="text-xl font-semibold">CBC Admin Login</h1>

                <div>
                    <label htmlFor="email" className="block text-sm font-medium">
                        Email
                    </label>
                    <input
                        id="email"
                        name="email"
                        type="email"
                        required
                        autoComplete="email"
                        className="mt-1 w-full rounded border border-neutral-300 p-2"
                    />
                </div>

                <div>
                    <label htmlFor="password" className="block text-sm font-medium">
                        Password
                    </label>
                    <input
                        id="password"
                        name="password"
                        type="password"
                        required
                        autoComplete="current-password"
                        className="mt-1 w-full rounded border border-neutral-300 p-2"
                    />
                </div>

                {state.error && (
                    <p className="text-sm text-red-600" role="alert">
                        {state.error}
                    </p>
                )}

                <button
                    type="submit"
                    disabled={pending}
                    className="w-full rounded bg-green-800 p-2 font-medium text-white disabled:opacity-60"
                >
                    {pending ? "Signing in..." : "Sign in"}
                </button>
            </form>
        </main>
    );
}