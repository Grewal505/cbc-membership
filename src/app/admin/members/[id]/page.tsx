import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { effectiveStatus } from "@/lib/status";
import { publicUrl } from "@/lib/urls";
import CopyButton from "./CopyButton";
import ConfirmForm from "./ConfirmForm";
import { archiveMember, restoreMember } from "./actions";

export const dynamic = "force-dynamic";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function MemberDetail({
                                               params,
                                               searchParams,
                                           }: {
    params: Promise<{ id: string }>;
    searchParams: Promise<{ created?: string; saved?: string }>;
}) {
    await requireAdmin();
    const { id } = await params;
    const { created, saved } = await searchParams;
    if (!UUID.test(id)) notFound();

    const db = createAdminClient();
    const { data: m } = await db
        .from("members")
        .select("*")
        .eq("id", id)
        .maybeSingle();
    if (!m) notFound();

    const url = publicUrl(m.public_token);

    return (
        <div className="max-w-xl space-y-4">
            {created && (
                <div className="rounded border border-green-300 bg-green-50 p-3 text-green-900">
                    Member created successfully.
                </div>
            )}
            {saved && (
                <div className="rounded border border-green-300 bg-green-50 p-3 text-green-900">
                    Changes saved.
                </div>
            )}
            {m.archived_at && (
                <div className="rounded border border-amber-300 bg-amber-50 p-3 text-amber-900">
                    This member is archived. Their public page shows as inactive.
                </div>
            )}

            <h1 className="text-2xl font-semibold">{m.full_name}</h1>

            <dl className="space-y-2 rounded-lg bg-white p-4 text-sm shadow">
                <div>
                    <dt className="text-neutral-500">Membership ID</dt>
                    <dd className="font-mono text-lg">{m.membership_id}</dd>
                </div>
                <div>
                    <dt className="text-neutral-500">Status</dt>
                    <dd className="capitalize">{effectiveStatus(m)}</dd>
                </div>
                <div>
                    <dt className="text-neutral-500">Valid</dt>
                    <dd>
                        {m.activated_on} to {m.expires_on}
                    </dd>
                </div>
                <div>
                    <dt className="text-neutral-500">Email</dt>
                    <dd>{m.email}</dd>
                </div>
                <div>
                    <dt className="text-neutral-500">Mobile</dt>
                    <dd>{m.phone}</dd>
                </div>
            </dl>

            <div className="space-y-2 rounded-lg bg-white p-4 text-sm shadow">
                <p className="text-neutral-500">Public page and NFC URL</p>
                <p className="break-all font-mono">{url}</p>
                <div className="flex flex-wrap gap-2">
                    <CopyButton text={url} label="Copy page URL" />
                    <CopyButton text={url} label="Copy NFC URL" />
                </div>
                <p className="text-xs text-neutral-500">
                    The NFC card stores this link only. Never write private details to
                    the card.
                </p>
            </div>

            <div className="space-y-3 rounded-lg bg-white p-4 text-sm shadow">
                <p className="text-neutral-500">QR code (opens the same public page)</p>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                    src={`/admin/members/${m.id}/qr?size=320`}
                    alt={`QR code for ${m.membership_id}`}
                    width={160}
                    height={160}
                    className="rounded border"
                />
                <div className="flex flex-wrap gap-2">
                    <a
                        href={`/admin/members/${m.id}/qr?format=png&size=1024&download=1`}
                        className="rounded border border-neutral-300 px-3 py-1 text-sm"
                    >
                        Download PNG
                    </a>
                    <a
                        href={`/admin/members/${m.id}/qr?format=svg&download=1`}
                        className="rounded border border-neutral-300 px-3 py-1 text-sm"
                    >
                        Download SVG
                    </a>
                </div>
                <p className="text-xs text-neutral-500">
                    Use SVG for printing. Anyone can scan or copy this code, so it shows
                    membership status only and is not proof of identity.
                </p>
            </div>

            <div className="flex flex-wrap gap-2">
                <Link
                    href={`/admin/members/${m.id}/edit`}
                    className="rounded bg-green-800 px-3 py-1 text-sm text-white"
                >
                    Edit
                </Link>
                {m.archived_at ? (
                    <ConfirmForm
                        action={restoreMember}
                        id={m.id}
                        label="Restore member"
                        message="Restore this member? Their public page will show their normal status again."
                    />
                ) : (
                    <ConfirmForm
                        action={archiveMember}
                        id={m.id}
                        label="Archive member"
                        danger
                        message="Archive this member? Their public page will show as inactive. Their record is kept and you can restore them later."
                    />
                )}
            </div>

            <Link href="/admin/members" className="underline">
                Back to members
            </Link>
        </div>
    );
}