import type { CSSProperties, ReactNode } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import QRCode from "qrcode";
import { createAdminClient } from "@/lib/supabase/admin";
import { publicUrl } from "@/lib/urls";
import { LEGAL } from "@/lib/legal";
import UtrForm from "./UtrForm";
import CopyButton from "./CopyButton";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
    title: "Payment | CBC",
    robots: { index: false, follow: false },
};

/* ===== CHANGE THESE TO YOUR LOGO COLORS ===== */
const PAY = {
    bg: "#031a11", // page background
    panel: "#062a1b", // right-hand payment panel
    side: "#0c5a38", // left-hand summary panel
    ink: "#e9fff5", // main text
    muted: "#b9dccb", // secondary text
    accent: "#7dffc4", // buttons, highlights, logo chip
    onAccent: "#031a11", // text on top of accent buttons
    warn: "#ffc857", // amount warning box
    bad: "#ff7a6b", // error messages
    qrDark: "#031a11", // QR squares (keep dark so it scans)
};
/* ============================================= */

const payVars = {
    "--pay-bg": PAY.bg,
    "--pay-panel": PAY.panel,
    "--pay-side": PAY.side,
    "--pay-ink": PAY.ink,
    "--pay-muted": PAY.muted,
    "--pay-accent": PAY.accent,
    "--pay-on-accent": PAY.onAccent,
    "--pay-warn": PAY.warn,
    "--pay-bad": PAY.bad,
    "--pay-line": "color-mix(in srgb, var(--pay-accent) 30%, transparent)",
} as CSSProperties;

const BTN =
    "block rounded p-3 text-center font-bold bg-[color:var(--pay-accent)] text-[color:var(--pay-on-accent)]";

const TOKEN = /^[A-Za-z0-9]{24}$/;

type Summary = {
    amount_inr: number;
    duration_months: number;
    reference: string;
    full_name: string;
};

function when(iso: string) {
    return new Date(iso).toLocaleString("en-IN", {
        timeZone: "Asia/Kolkata",
        day: "2-digit",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
    });
}

function upiLink(pa: string, pn: string, amount: number, ref: string) {
    return (
        "upi://pay?" +
        [
            `pa=${encodeURIComponent(pa)}`,
            `pn=${encodeURIComponent(pn)}`,
            `am=${amount.toFixed(2)}`,
            "cu=INR",
            `tn=${encodeURIComponent(ref)}`,
        ].join("&")
    );
}

function Frame({ app, children }: { app: Summary; children: ReactNode }) {
    return (
        <main
            style={payVars}
            className="min-h-screen bg-[color:var(--pay-bg)] px-4 py-8 text-[color:var(--pay-ink)]"
        >
            <div className="mx-auto grid max-w-3xl overflow-hidden rounded-2xl border-2 border-[color:var(--pay-line)] bg-[color:var(--pay-panel)] shadow-[8px_8px_0_#000] md:grid-cols-[1fr_1.4fr]">
                <aside className="bg-[color:var(--pay-side)] p-6">
                    <div className="flex items-center gap-3">
            <span className="rounded bg-[color:var(--pay-accent)] px-2 py-1 text-lg font-black text-[color:var(--pay-on-accent)]">
              CBC
            </span>
                        <span className="text-sm">Cyber Buffet Club</span>
                    </div>
                    <p className="mt-8 text-sm text-[color:var(--pay-muted)]">
                        Membership · {app.duration_months} months
                    </p>
                    <p className="mt-1 text-5xl font-black">₹{app.amount_inr}</p>
                    <dl className="mt-8 space-y-3 text-sm">
                        <div>
                            <dt className="text-[color:var(--pay-muted)]">Name</dt>
                            <dd className="break-words">{app.full_name}</dd>
                        </div>
                        <div>
                            <dt className="text-[color:var(--pay-muted)]">Reference</dt>
                            <dd className="font-mono">{app.reference}</dd>
                        </div>
                    </dl>
                </aside>
                <section className="p-6">{children}</section>
            </div>
        </main>
    );
}

export default async function PayPage({
                                          params,
                                      }: {
    params: Promise<{ token: string }>;
}) {
    const { token } = await params;
    if (!TOKEN.test(token)) notFound();

    const db = createAdminClient();
    const { data: found } = await db
        .from("applications")
        .select(
            "id, reference, full_name, amount_inr, duration_months, status, expires_at, utr, rejection_reason, member_id"
        )
        .eq("access_token", token)
        .maybeSingle();
    if (!found) notFound();

    let app = found;
    if (
        app.status === "awaiting_payment" &&
        new Date(app.expires_at) < new Date()
    ) {
        await db
            .from("applications")
            .update({ status: "expired" })
            .eq("id", app.id)
            .eq("status", "awaiting_payment");
        app = { ...app, status: "expired" };
    }

    if (app.status === "approved") {
        const { data: member } = app.member_id
            ? await db
                .from("members")
                .select("membership_id, public_token")
                .eq("id", app.member_id)
                .maybeSingle()
            : { data: null };

        return (
            <Frame app={app}>
                <h1 className="text-2xl font-black">Welcome to CBC</h1>
                <p className="mt-2 text-[color:var(--pay-muted)]">
                    Your payment is confirmed and your membership is active.
                </p>
                {member && (
                    <>
                        <p className="mt-6 text-sm text-[color:var(--pay-muted)]">
                            Your membership ID
                        </p>
                        <p className="font-mono text-3xl text-[color:var(--pay-accent)]">
                            {member.membership_id}
                        </p>
                        <a href={publicUrl(member.public_token)} className={`mt-6 ${BTN}`}>
                            Open your member page
                        </a>
                    </>
                )}
            </Frame>
        );
    }

    if (app.status === "payment_submitted") {
        return (
            <Frame app={app}>
                <h1 className="text-2xl font-black">Payment submitted</h1>
                <p className="mt-2 text-[color:var(--pay-muted)]">
                    Thanks. CBC checks each payment by hand, so this can take a little
                    while. Bookmark this page and come back to see the result.
                </p>
                {app.utr && (
                    <p className="mt-4 text-sm text-[color:var(--pay-muted)]">
                        Transaction ID ending in{" "}
                        <span className="font-mono">{app.utr.slice(-4)}</span>
                    </p>
                )}
                <p className="mt-6 text-sm text-[color:var(--pay-muted)]">
                    Typed the wrong ID? Email {LEGAL.contactEmail} with your reference.
                </p>
            </Frame>
        );
    }

    if (app.status === "rejected") {
        return (
            <Frame app={app}>
                <h1 className="text-2xl font-black">
                    We couldn&apos;t confirm this payment
                </h1>
                {app.rejection_reason && (
                    <p className="mt-2 text-[color:var(--pay-muted)]">
                        {app.rejection_reason}
                    </p>
                )}
                <p className="mt-4 text-sm text-[color:var(--pay-muted)]">
                    If you were charged, contact {LEGAL.contactEmail} with your reference
                    and transaction ID.
                </p>
                <Link href="/join" className={`mt-6 ${BTN}`}>
                    Start again
                </Link>
            </Frame>
        );
    }

    if (app.status === "expired") {
        return (
            <Frame app={app}>
                <h1 className="text-2xl font-black">This application has expired</h1>
                <p className="mt-2 text-[color:var(--pay-muted)]">
                    The payment window has closed. If you already paid, email{" "}
                    {LEGAL.contactEmail} with your reference and transaction ID.
                </p>
                <Link href="/join" className={`mt-6 ${BTN}`}>
                    Start again
                </Link>
            </Frame>
        );
    }

    // awaiting_payment
    const upiId = process.env.UPI_ID;
    const payee = process.env.UPI_PAYEE_NAME || "Cyber Buffet Club";

    if (!upiId) {
        return (
            <Frame app={app}>
                <h1 className="text-2xl font-black">Payments aren&apos;t open yet</h1>
                <p className="mt-2 text-[color:var(--pay-muted)]">
                    Please contact {LEGAL.contactEmail}.
                </p>
            </Frame>
        );
    }

    const link = upiLink(upiId, payee, app.amount_inr, app.reference);
    const qr = await QRCode.toDataURL(link, {
        margin: 2,
        width: 320,
        errorCorrectionLevel: "M",
        color: { dark: PAY.qrDark, light: "#ffffff" },
    });

    return (
        <Frame app={app}>
            <p className="font-mono text-xs text-[color:var(--pay-accent)]">
                step 1 of 2
            </p>
            <h1 className="mt-1 text-2xl font-black">Pay ₹{app.amount_inr} by UPI</h1>

            <a href={link} className={`mt-4 md:hidden ${BTN}`}>
                Pay ₹{app.amount_inr} with your UPI app
            </a>

            <div className="mt-4 flex flex-col items-center rounded-xl bg-white p-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                    src={qr}
                    alt={`UPI QR code to pay ₹${app.amount_inr}`}
                    width={220}
                    height={220}
                />
            </div>
            <p className="mt-2 text-center text-xs text-[color:var(--pay-muted)]">
                Scan with any UPI app
                <span className="md:hidden"> on another device</span>
            </p>

            <dl className="mt-5 space-y-3 text-sm">
                <div>
                    <dt className="text-[color:var(--pay-muted)]">Pay to</dt>
                    <dd>{payee}</dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                        <dt className="text-[color:var(--pay-muted)]">UPI ID</dt>
                        <dd className="break-all font-mono">{upiId}</dd>
                    </div>
                    <CopyButton text={upiId} label="Copy" />
                </div>
                <div className="flex items-center justify-between gap-3">
                    <div>
                        <dt className="text-[color:var(--pay-muted)]">Payment note</dt>
                        <dd className="font-mono">{app.reference}</dd>
                    </div>
                    <CopyButton text={app.reference} label="Copy" />
                </div>
            </dl>

            <p className="mt-4 rounded border border-[color:var(--pay-warn)] p-3 text-sm text-[color:var(--pay-warn)]">
                Pay exactly ₹{app.amount_inr}. Other amounts can&apos;t be approved. If
                your app asks for a note, enter the reference above.
            </p>

            <hr className="my-6 border-[color:var(--pay-line)]" />

            <p className="font-mono text-xs text-[color:var(--pay-accent)]">
                step 2 of 2
            </p>
            <h2 className="mt-1 text-xl font-black">I&apos;ve paid</h2>
            <UtrForm token={token} />

            <p className="mt-4 text-xs text-[color:var(--pay-muted)]">
                Please pay and submit before {when(app.expires_at)} (IST). Payments go
                to CBC&apos;s UPI account and are confirmed by hand, so your membership
                starts after CBC approves it.
            </p>
        </Frame>
    );
}