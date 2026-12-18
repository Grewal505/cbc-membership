import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import ConfirmForm from "@/app/admin/members/[id]/ConfirmForm";
import ResourceForm from "./ResourceForm";
import { deleteResource, toggleResource } from "./actions";

export const dynamic = "force-dynamic";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function host(url: string) {
    try {
        return new URL(url).hostname.replace(/^www\./, "");
    } catch {
        return "invalid link";
    }
}

export default async function DownloadsPage({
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

    const db = createAdminClient();
    const { data: items } = await db
        .from("resources")
        .select("id, title, description, url, button_label, made_by, is_active, sort_order")
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: true });

    const editing =
        sp.edit && UUID.test(sp.edit)
            ? items?.find((i) => i.id === sp.edit)
            : undefined;

    return (
        <div className="max-w-2xl space-y-6">
            <div>
                <h1 className="text-2xl font-semibold">Downloads</h1>
                <p className="mt-1 text-sm text-neutral-600">
                    Links shown to Active members under &quot;downloads&quot;. CBC doesn&apos;t
                    host the files. Check each link, and get the creator&apos;s permission,
                    before you add it.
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

            <div className="space-y-3">
                {items?.map((i) => (
                    <div key={i.id} className="rounded-lg bg-white p-4 shadow">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                            <div>
                                <p className="text-lg font-semibold">{i.title}</p>
                                <p className="text-sm text-neutral-600">
                                    Button: {i.button_label} · opens {host(i.url)}
                                    {i.made_by ? ` · made by ${i.made_by}` : ""}
                                </p>
                            </div>
                            <span
                                className={`rounded-full px-2 py-0.5 text-xs ${
                                    i.is_active
                                        ? "bg-green-100 text-green-900"
                                        : "bg-neutral-200 text-neutral-700"
                                }`}
                            >
                {i.is_active ? "live" : "hidden"}
              </span>
                        </div>
                        {i.description && <p className="mt-1 text-sm">{i.description}</p>}
                        <p className="mt-1 break-all font-mono text-xs text-neutral-500">{i.url}</p>

                        <div className="mt-3 flex flex-wrap items-center gap-2">
                            <Link
                                href={`/admin/downloads?edit=${i.id}`}
                                className="rounded bg-green-800 px-3 py-1 text-sm text-white"
                            >
                                Edit
                            </Link>
                            <form action={toggleResource}>
                                <input type="hidden" name="id" value={i.id} />
                                <input type="hidden" name="next" value={i.is_active ? "0" : "1"} />
                                <button type="submit" className="rounded border border-neutral-300 px-3 py-1 text-sm">
                                    {i.is_active ? "Hide" : "Show"}
                                </button>
                            </form>
                            <ConfirmForm
                                action={deleteResource}
                                id={i.id}
                                label="Delete"
                                danger
                                message="Delete this download permanently? Use Hide instead if you may want it back."
                            />
                        </div>
                    </div>
                ))}
                {items?.length === 0 && (
                    <p className="rounded-lg bg-white p-4 text-sm text-neutral-500 shadow">
                        No downloads yet.
                    </p>
                )}
            </div>

            <ResourceForm
                key={`res-${editing?.id ?? "new"}-${sp.t ?? ""}`}
                item={editing}
            />
        </div>
    );
}