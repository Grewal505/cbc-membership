import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { effectiveStatus, type EffectiveStatus } from "@/lib/status";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
    title: "CBC Membership",
    robots: { index: false, follow: false },
};

const TOKEN = /^[A-Za-z0-9]{12}$/;

const STATUS_UI: Record<
    EffectiveStatus,
    { label: string; message: string; tone: "ok" | "warn" | "bad" }
> = {
    active: {
        label: "ACTIVE",
        message: "This membership is active.",
        tone: "ok",
    },
    expired: {
        label: "EXPIRED",
        message: "This membership has expired. Contact CBC to renew.",
        tone: "bad",
    },
    suspended: {
        label: "SUSPENDED",
        message: "This membership is currently restricted. Contact CBC for help.",
        tone: "bad",
    },
    inactive: {
        label: "INACTIVE",
        message: "This membership is currently inactive.",
        tone: "warn",
    },
    archived: {
        label: "INACTIVE",
        message: "This membership is currently inactive.",
        tone: "warn",
    },
};

const TONE = {
    ok: "border-[#7ef0c0] text-[#7ef0c0]",
    warn: "border-amber-300 text-amber-300",
    bad: "border-red-400 text-red-400",
};

function formatDate(iso: string) {
    return new Date(iso + "T00:00:00Z").toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        timeZone: "UTC",
    });
}

export default async function MemberPage({
                                             params,
                                         }: {
    params: Promise<{ token: string }>;
}) {
    const { token } = await params;
    if (!TOKEN.test(token)) notFound();

    const db = createAdminClient();
    const { data: m } = await db
        .from("members")
        .select(
            "membership_id, full_name, display_name, tagline, status, activated_on, expires_on, archived_at"
        )
        .eq("public_token", token)
        .maybeSingle();

    if (!m) notFound();

    const status = effectiveStatus(m);
    const ui = STATUS_UI[status];
    const name = m.display_name?.trim() || m.full_name;

    return (
        <main className="min-h-screen bg-[#04281a] px-5 py-8 text-[#e6fff4]">
            <div className="mx-auto w-full max-w-md">
                <header className="flex items-center justify-between font-mono text-xs tracking-widest text-[#7ef0c0]">
                    <span>&gt; CYBER BUFFET CLUB_</span>
                    <span className="opacity-60">MEMBER</span>
                </header>

                <section className="mt-6 rounded-2xl border border-[#7ef0c0]/30 bg-gradient-to-br from-[#0a4a2f] to-[#04281a] p-6 shadow-lg">
                    <p className="font-mono text-xs uppercase tracking-widest text-[#7ef0c0]/70">
                        Membership card
                    </p>
                    <h1 className="mt-3 break-words text-3xl font-bold leading-tight">
                        {name}
                    </h1>
                    {m.tagline && (
                        <p className="mt-2 text-sm text-[#e6fff4]/80">{m.tagline}</p>
                    )}

                    <dl className="mt-6 space-y-3 font-mono text-sm">
                        <div className="flex justify-between border-b border-[#7ef0c0]/15 pb-2">
                            <dt className="text-[#7ef0c0]/70">ID</dt>
                            <dd className="tracking-wider">{m.membership_id}</dd>
                        </div>
                        <div className="flex justify-between border-b border-[#7ef0c0]/15 pb-2">
                            <dt className="text-[#7ef0c0]/70">VALID FROM</dt>
                            <dd>{formatDate(m.activated_on)}</dd>
                        </div>
                        <div className="flex justify-between">
                            <dt className="text-[#7ef0c0]/70">
                                {status === "expired" ? "EXPIRED ON" : "VALID UNTIL"}
                            </dt>
                            <dd>{formatDate(m.expires_on)}</dd>
                        </div>
                    </dl>
                </section>

                <section
                    className={`mt-5 rounded-xl border p-4 ${TONE[ui.tone]}`}
                    aria-live="polite"
                >
                    <p className="font-mono text-sm font-bold tracking-widest">
                        STATUS: {ui.label}
                    </p>
                    <p className="mt-1 text-sm text-[#e6fff4]/85">{ui.message}</p>
                </section>

                <p className="mt-6 text-center text-xs text-[#e6fff4]/50">
                    This page shows membership status only. It is not proof of identity.
                </p>

                <footer className="mt-8 text-center font-mono text-xs tracking-widest text-[#7ef0c0]/60">
                    MORE THAN A CLUB. IT&apos;S A COMMUNITY.
                </footer>
            </div>
        </main>
    );
}