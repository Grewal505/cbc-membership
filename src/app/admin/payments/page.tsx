import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { approveApplication, rejectApplication } from "./actions";
import RejectForm from "./RejectForm";

export const dynamic = "force-dynamic";

const MESSAGES: Record<string, string> = {
    invalid: "That request wasn't valid.",
    amount: "Enter the amount you received as a whole number.",
    mismatch:
        "The amount you typed doesn't match the price, so nothing was approved.",
    state: "That application was already decided or isn't ready for approval.",
    duplicate:
        "A member with this email or mobile already exists, so it couldn't be approved. Reject it or contact the person.",
    reason: "Enter a reason of at least 3 characters.",
    failed: "Something went wrong. Please try again.",
};

function when(iso: string | null) {
    if (!iso) return "-";
    return new Date(iso).toLocaleString("en-IN", {
        timeZone: "Asia/Kolkata",
        day: "2-digit",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
    });
}

export default async function PaymentsPage({
                                               searchParams,
                                           }: {
    searchParams: Promise<{ error?: string; done?: string }>;
}) {
    await requireAdmin();
    const { error, done } = await searchParams;
    const db = createAdminClient();

    const { data: submitted } = await db
        .from("applications")
        .select(
            "id, reference, full_name, email, phone, amount_inr, utr, utr_submitted_at"
        )
        .eq("status", "payment_submitted")
        .order("utr_submitted_at", { ascending: true });

    const { data: waiting } = await db
        .from("applications")
        .select("id, reference, full_name, phone, amount_inr, expires_at")
        .eq("status", "awaiting_payment")
        .gt("expires_at", new Date().toISOString())
        .order("created_at", { ascending: false })
        .limit(20);

    const { data: recent } = await db
        .from("applications")
        .select(
            "id, reference, full_name, status, amount_received_inr, decided_at, member_id"
        )
        .in("status", ["approved", "rejected"])
        .order("decided_at", { ascending: false })
        .limit(10);

    return (
        <div className="space-y-8">
            <h1 className="text-2xl font-semibold">Payments</h1>

            {error && (
                <div
                    role="alert"
                    className="rounded border border-red-300 bg-red-50 p-3 text-red-900"
                >
                    {MESSAGES[error] ?? MESSAGES.failed}
                </div>
            )}
            {done === "rejected" && (
                <div className="rounded border border-green-300 bg-green-50 p-3 text-green-900">
                    Application rejected.
                </div>
            )}

            <section>
                <h2 className="font-semibold">
                    Waiting for your approval ({submitted?.length ?? 0})
                </h2>
                <p className="mt-1 text-sm text-neutral-600">
                    Open FamPay, find the payment with the matching UTR, then type the
                    amount you received.
                </p>

                <div className="mt-3 space-y-3">
                    {submitted?.map((a) => (
                        <div key={a.id} className="rounded-lg bg-white p-4 shadow">
                            <div className="flex flex-wrap justify-between gap-2">
                                <p className="font-medium">{a.full_name}</p>
                                <p className="font-mono text-sm">{a.reference}</p>
                            </div>
                            <dl className="mt-2 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
                                <div>
                                    <dt className="text-neutral-500">Mobile</dt>
                                    <dd>{a.phone}</dd>
                                </div>
                                <div>
                                    <dt className="text-neutral-500">Email</dt>
                                    <dd className="break-all">{a.email}</dd>
                                </div>
                                <div>
                                    <dt className="text-neutral-500">UTR to find in FamPay</dt>
                                    <dd className="font-mono">{a.utr}</dd>
                                </div>
                                <div>
                                    <dt className="text-neutral-500">Amount due</dt>
                                    <dd>₹{a.amount_inr}</dd>
                                </div>
                                <div>
                                    <dt className="text-neutral-500">Submitted</dt>
                                    <dd>{when(a.utr_submitted_at)}</dd>
                                </div>
                            </dl>

                            <div className="mt-4 flex flex-wrap items-start gap-6 border-t pt-4">
                                <form
                                    action={approveApplication}
                                    className="flex flex-wrap items-end gap-2"
                                >
                                    <input type="hidden" name="id" value={a.id} />
                                    <label className="text-sm">
                                        Amount received (₹)
                                        <input
                                            name="amount"
                                            type="number"
                                            inputMode="numeric"
                                            min={1}
                                            step={1}
                                            required
                                            className="mt-1 block w-28 rounded border border-neutral-300 p-2"
                                        />
                                    </label>
                                    <button
                                        type="submit"
                                        className="rounded bg-green-800 px-3 py-2 text-sm font-medium text-white"
                                    >
                                        Approve
                                    </button>
                                </form>
                                <RejectForm id={a.id} action={rejectApplication} />
                            </div>
                        </div>
                    ))}
                    {submitted?.length === 0 && (
                        <p className="rounded-lg bg-white p-4 text-sm text-neutral-500 shadow">
                            Nothing waiting.
                        </p>
                    )}
                </div>
            </section>

            <section>
                <h2 className="font-semibold">
                    Started but not paid yet ({waiting?.length ?? 0})
                </h2>
                <div className="mt-3 overflow-x-auto rounded-lg bg-white shadow">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b bg-neutral-100">
                        <tr>
                            <th className="p-3">Reference</th>
                            <th className="p-3">Name</th>
                            <th className="p-3">Mobile</th>
                            <th className="p-3">Window closes</th>
                        </tr>
                        </thead>
                        <tbody>
                        {waiting?.map((a) => (
                            <tr key={a.id} className="border-b last:border-0">
                                <td className="p-3 font-mono">{a.reference}</td>
                                <td className="p-3">{a.full_name}</td>
                                <td className="p-3">{a.phone}</td>
                                <td className="p-3">{when(a.expires_at)}</td>
                            </tr>
                        ))}
                        {waiting?.length === 0 && (
                            <tr>
                                <td className="p-3 text-neutral-500" colSpan={4}>
                                    None.
                                </td>
                            </tr>
                        )}
                        </tbody>
                    </table>
                </div>
            </section>

            <section>
                <h2 className="font-semibold">Recent decisions</h2>
                <div className="mt-3 overflow-x-auto rounded-lg bg-white shadow">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b bg-neutral-100">
                        <tr>
                            <th className="p-3">Reference</th>
                            <th className="p-3">Name</th>
                            <th className="p-3">Result</th>
                            <th className="p-3">When</th>
                        </tr>
                        </thead>
                        <tbody>
                        {recent?.map((a) => (
                            <tr key={a.id} className="border-b last:border-0">
                                <td className="p-3 font-mono">{a.reference}</td>
                                <td className="p-3">
                                    {a.member_id ? (
                                        <Link
                                            className="underline"
                                            href={`/admin/members/${a.member_id}`}
                                        >
                                            {a.full_name}
                                        </Link>
                                    ) : (
                                        a.full_name
                                    )}
                                </td>
                                <td className="p-3 capitalize">
                                    {a.status}
                                    {a.status === "approved" && a.amount_received_inr
                                        ? ` (₹${a.amount_received_inr})`
                                        : ""}
                                </td>
                                <td className="p-3">{when(a.decided_at)}</td>
                            </tr>
                        ))}
                        {recent?.length === 0 && (
                            <tr>
                                <td className="p-3 text-neutral-500" colSpan={4}>
                                    No decisions yet.
                                </td>
                            </tr>
                        )}
                        </tbody>
                    </table>
                </div>
            </section>
        </div>
    );
}