import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { todayIST } from "@/lib/status";
import ConfirmForm from "@/app/admin/members/[id]/ConfirmForm";
import AnnouncementForm from "./AnnouncementForm";
import { deleteAnnouncement, toggleAnnouncement } from "./actions";

export const dynamic = "force-dynamic";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function fmtDate(iso: string) {
    return new Date(iso + "T00:00:00Z").toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        timeZone: "UTC",
    });
}

function fmtPosted(iso: string) {
    return new Date(iso).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        timeZone: "Asia/Kolkata",
    });
}

export default async function AnnouncementsPage({
                                                    searchParams,
                                                }: {
    searchParams: Promise<{
        edit?: string;
        saved?: string;
        deleted?: string;
        error?: string;
        t?: string;
    }>;
}) {
    await requireAdmin();
    const sp = await searchParams;
    const today = todayIST();

    const db = createAdminClient();
    const { data: items } = await db
        .from("announcements")
        .select("id, title, body, link_url, link_label, expires_on, is_active, created_at")
        .order("created_at", { ascending: false })
        .limit(100);

    const editing =
        sp.edit && UUID.test(sp.edit)
            ? items?.find((i) => i.id === sp.edit)
            : undefined;

    return (
        <div className="max-w-2xl space-y-6">
            <div>
                <h1 className="text-2xl font-semibold">Announcements</h1>
                <p className="mt-1 text-sm text-neutral-600">
                    Shown at the top of every Active member&apos;s page. The newest three
                    live announcements are shown. Don&apos;t post anything private, because
                    anyone who opens a member link can read them.
                </p>
            </div>

            {(sp.saved || sp.deleted) && (
                <div className="rounded border border-green-300 bg-green-50 p-3 text-green-900">
                    {sp.deleted ? "Deleted." : "Saved."}
                </div>
            )}
            {sp.error && (
                <div role="alert" className="rounded border border-red-300 bg-red-50 p-3 text-red-900">
                    Something went wrong. Please try again.
                </div>
            )}

            <AnnouncementForm
                key={`ann-${editing?.id ?? "new"}-${sp.t ?? ""}`}
                item={editing}
            />

            <div className="space-y-3">
                {items?.map((i) => {
                    const expired = !!i.expires_on && i.expires_on < today;
                    const live = i.is_active && !expired;
                    return (
                        <div key={i.id} className="rounded-lg bg-white p-4 shadow">
                            <div className="flex flex-wrap items-start justify-between gap-2">
                                <div>
                                    <p className="text-lg font-semibold">{i.title}</p>
                                    <p className="text-xs text-neutral-500">
                                        Posted {fmtPosted(i.created_at)}
                                        {i.expires_on ? ` · until ${fmtDate(i.expires_on)}` : ""}
                                    </p>
                                </div>
                                <span
                                    className={`rounded-full px-2 py-0.5 text-xs ${
                                        live
                                            ? "bg-green-100 text-green-900"
                                            : "bg-neutral-200 text-neutral-700"
                                    }`}
                                >
                  {!i.is_active ? "hidden" : expired ? "expired" : "live"}
                </span>
                            </div>
                            <p className="mt-2 whitespace-pre-line text-sm">{i.body}</p>
                            {i.link_url && (
                                <p className="mt-1 break-all font-mono text-xs text-neutral-500">
                                    Button &quot;{i.link_label || "Open"}&quot; → {i.link_url}
                                </p>
                            )}

                            <div className="mt-3 flex flex-wrap items-center gap-2">
                                <Link
                                    href={`/admin/announcements?edit=${i.id}`}
                                    className="rounded bg-green-800 px-3 py-1 text-sm text-white"
                                >
                                    Edit
                                </Link>
                                <form action={toggleAnnouncement}>
                                    <input type="hidden" name="id" value={i.id} />
                                    <input type="hidden" name="next" value={i.is_active ? "0" : "1"} />
                                    <button type="submit" className="rounded border border-neutral-300 px-3 py-1 text-sm">
                                        {i.is_active ? "Hide" : "Show"}
                                    </button>
                                </form>
                                <ConfirmForm
                                    action={deleteAnnouncement}
                                    id={i.id}
                                    label="Delete"
                                    danger
                                    message="Delete this announcement permanently? Use Hide instead if you may want it back."
                                />
                            </div>
                        </div>
                    );
                })}
                {items?.length === 0 && (
                    <p className="rounded-lg bg-white p-4 text-sm text-neutral-500 shadow">
                        No announcements yet.
                    </p>
                )}
            </div>
        </div>
    );
}