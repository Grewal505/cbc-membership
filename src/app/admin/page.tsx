import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { effectiveStatus, todayIST } from "@/lib/status";

export const dynamic = "force-dynamic";

function addDays(iso: string, days: number) {
    const d = new Date(iso + "T00:00:00Z");
    d.setUTCDate(d.getUTCDate() + days);
    return d.toISOString().slice(0, 10);
}

function Stat({
                  label,
                  value,
                  href,
              }: {
    label: string;
    value: number;
    href?: string;
}) {
    const body = (
        <div className="rounded-lg bg-white p-4 shadow">
            <p className="text-sm text-neutral-500">{label}</p>
            <p className="mt-1 text-3xl font-semibold">{value}</p>
        </div>
    );
    return href ? <Link href={href}>{body}</Link> : body;
}

export default async function AdminHome() {
    await requireAdmin();
    const db = createAdminClient();

    const { data: members } = await db
        .from("members")
        .select(
            "id, membership_id, full_name, status, expires_on, archived_at, created_at"
        )
        .is("archived_at", null)
        .order("created_at", { ascending: false })
        .limit(1000);

    const { count: archivedCount } = await db
        .from("members")
        .select("*", { count: "exact", head: true })
        .not("archived_at", "is", null);

    const { count: partnerCount } = await db
        .from("partners")
        .select("*", { count: "exact", head: true });

    const list = members ?? [];
    const today = todayIST();
    const soon = addDays(today, 30);

    const active = list.filter((m) => effectiveStatus(m) === "active");
    const expired = list.filter((m) => effectiveStatus(m) === "expired");
    const inactive = list.filter((m) => {
        const s = effectiveStatus(m);
        return s === "inactive" || s === "suspended";
    });
    const expiringSoon = active
        .filter((m) => m.expires_on <= soon)
        .sort((a, b) => a.expires_on.localeCompare(b.expires_on));
    const recent = list.slice(0, 5);

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-semibold">Dashboard</h1>
                <Link
                    href="/admin/members/new"
                    className="rounded bg-green-800 px-3 py-2 text-sm font-medium text-white"
                >
                    Add member
                </Link>
            </div>

            <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
                <Stat label="Total members" value={list.length} href="/admin/members" />
                <Stat label="Active" value={active.length} />
                <Stat label="Expired" value={expired.length} />
                <Stat label="Inactive or suspended" value={inactive.length} />
                <Stat label="Expiring in 30 days" value={expiringSoon.length} />
                <Stat label="Partners" value={partnerCount ?? 0} />
            </div>

            <div className="grid gap-4 md:grid-cols-2">
                <section className="rounded-lg bg-white p-4 shadow">
                    <h2 className="font-semibold">Recently added</h2>
                    <ul className="mt-2 divide-y text-sm">
                        {recent.map((m) => (
                            <li key={m.id} className="flex justify-between py-2">
                                <Link className="underline" href={`/admin/members/${m.id}`}>
                                    {m.membership_id}
                                </Link>
                                <span>{m.full_name}</span>
                            </li>
                        ))}
                        {recent.length === 0 && (
                            <li className="py-2 text-neutral-500">No members yet.</li>
                        )}
                    </ul>
                </section>

                <section className="rounded-lg bg-white p-4 shadow">
                    <h2 className="font-semibold">Expiring soon</h2>
                    <ul className="mt-2 divide-y text-sm">
                        {expiringSoon.slice(0, 5).map((m) => (
                            <li key={m.id} className="flex justify-between py-2">
                                <Link className="underline" href={`/admin/members/${m.id}`}>
                                    {m.membership_id}
                                </Link>
                                <span>
                  {m.full_name} · {m.expires_on}
                </span>
                            </li>
                        ))}
                        {expiringSoon.length === 0 && (
                            <li className="py-2 text-neutral-500">
                                Nothing expiring in the next 30 days.
                            </li>
                        )}
                    </ul>
                </section>
            </div>

            <p className="text-xs text-neutral-500">
                Archived members ({archivedCount ?? 0}) are not counted above.{" "}
                <Link className="underline" href="/admin/members?archived=1">
                    View archived
                </Link>
            </p>
        </div>
    );
}