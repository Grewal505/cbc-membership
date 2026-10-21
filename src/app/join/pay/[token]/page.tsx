import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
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
        <main className="min-h-screen bg-[#031a11] px-4 py-8 text-[#e9fff5]">
            <div className="mx-auto grid max-w-3xl overflow-hidden rounded-2xl border-2 border-[#7dffc4]/30 bg-[#062a1b] shadow-[8px_8px_0_#000] md:grid-cols-[1fr_1.4fr]">
                <aside className="bg-[#0c5a38] p-6">
                    <div className="flex items-center gap-3">
            <span className="rounded bg-[#7dffc4] px-2 py-1 text-lg font-black text-[#031a11]">
              CBC
            </span>
                        <span className="text-sm">Cyber Buffet Club</span>
                    </div>
                    <p className="mt-8 text-sm text-[#e9fff5]/75">
                        Membership · {app.duration_months} months
                    </p>
                    <p className="mt-1 text-5xl font-black">₹{app.amount_inr}</p>
                    <dl className="mt-8 space-y-3 text-sm">
                        <div>
                            <dt className="text-[#e9fff5]/75">Name</dt>
                            <dd className="break-words">{app.full_name}</dd>
                        </div>
                        <div>
                            <dt className="text-[#e9fff5]/75">Reference</dt>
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
                <p className="mt-2 text-[#e9fff5]/80">
                    Your payment is confirmed and your membership is active.
                </p>
                {member && (
                    <>
                        <p className="mt-6 text-sm text-[#e9fff5]/75">Your membership ID</p>
                        <p className="font-mono text-3xl text-[#7dffc4]">
                            {member.membership_id}
                        </p>
                        <a
                            href={publicUrl(member.public_token)}
                            className="mt-6 block rounded bg-[#7dffc4] p-3 text-center font-bold text-[#031a11]"
                        >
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
                <p className="mt-2 text-[#e9fff5]/80">
                    Thanks. CBC checks each payment by hand, so this can take a little
                    while. Bookmark this page and come back to see the result.
                </p>
                {app.utr && (
                    <p className="mt-4 text-sm text-[#e9fff5]/75">
                        Transaction ID ending in{" "}
                        <span className="font-mono">{app.utr.slice(-4)}</span>
                    </p>
                )}
                <p className="mt-6 text-sm text-[#e9fff5]/75">
                    Typed the wrong ID? Email {LEGAL.contactEmail} with your reference.
                </p>
            </Frame>
        );
    }

    if (app.status === "rejected") {
        return (
            <Frame app={app}>
                <h1 className="text-2xl font-black">We couldn&apos;t confirm this payment</h1>
                {app.rejection_reason && (
                    <p className="mt-2 text-[#e9fff5]/80">{app.rejection_reason}</p>
                )}
                <p className="mt-4 text-sm text-[#e9fff5]/75">
                    If you were charged, contact {LEGAL.contactEmail} with your reference
                    and transaction ID.
                </p>
                <Link
                    href="/join"
                    className="mt-6 block rounded bg-[#7dffc4] p-3 text-center font-bold text-[#031a11]"
                >
                    Start again
                </Link>
            </Frame>
        );
    }

    if (app.status === "expired") {
        return (
            <Frame app={app}>
                <h1 className="text-2xl font-black">This application has expired</h1>
                <p className="mt-2 text-[#e9fff5]/80">
                    The payment window has closed. If you already paid, email{" "}
                    {LEGAL.contactEmail} with your reference and transaction ID.
                </p>
                <Link
                    href="/join"
                    className="mt-6 block rounded bg-[#7dffc4] p-3 text-center font-bold text-[#031a11]"
                >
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
                <p className="mt-2 text-[#e9fff5]/80">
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
        color: { dark: "#031a11", light: "#ffffff" },
    });

    return (
        <Frame app={app}>
            <p className="font-mono text-xs text-[#7dffc4]">step 1 of 2</p>
            <h1 className="mt-1 text-2xl font-black">Pay ₹{app.amount_inr} by UPI</h1>

            <a
                href={link}
                className="mt-4 block rounded bg-[#7dffc4] p-3 text-center font-bold text-[#031a11] md:hidden"
            >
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
            <p className="mt-2 text-center text-xs text-[#e9fff5]/75">
                Scan with any UPI app
                <span className="md:hidden"> on another device</span>
            </p>

            <dl className="mt-5 space-y-3 text-sm">
                <div className="flex items-center justify-between gap-3">
                    <div>
                        <dt className="text-[#e9fff5]/75">Pay to</dt>
                        <dd>{payee}</dd>
                    </div>
                </div>
                <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                        <dt className="text-[#e9fff5]/75">UPI ID</dt>
                        <dd className="break-all font-mono">{upiId}</dd>
                    </div>
                    <CopyButton text={upiId} label="Copy" />
                </div>
                <div className="flex items-center justify-between gap-3">
                    <div>
                        <dt className="text-[#e9fff5]/75">Payment note</dt>
                        <dd className="font-mono">{app.reference}</dd>
                    </div>
                    <CopyButton text={app.reference} label="Copy" />
                </div>
            </dl>

            <p className="mt-4 rounded border border-[#ffc857]/60 p-3 text-sm text-[#ffc857]">
                Pay exactly ₹{app.amount_inr}. Other amounts can&apos;t be approved. If
                your app asks for a note, enter the reference above.
            </p>

            <hr className="my-6 border-[#7dffc4]/25" />

            <p className="font-mono text-xs text-[#7dffc4]">step 2 of 2</p>
            <h2 className="mt-1 text-xl font-black">I&apos;ve paid</h2>
            <UtrForm token={token} />

            <p className="mt-4 text-xs text-[#e9fff5]/70">
                Please pay and submit before {when(app.expires_at)} (IST). Payments go
                to CBC&apos;s UPI account and are confirmed by hand, so your membership
                starts after CBC approves it.
            </p>
        </Frame>
    );
}