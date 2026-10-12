import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { effectiveStatus } from "@/lib/status";

export const dynamic = "force-dynamic";

export default async function MembersPage({
                                              searchParams,
                                          }: {
    searchParams: Promise<{ q?: string }>;
}) {
    await requireAdmin();
    const { q = "" } = await searchParams;
    const term = q.replace(/[,()%*\\]/g, " ").trim();

    const db = createAdminClient();
    let query = db
        .from("members")
        .select("id, membership_id, full_name, phone, status, expires_on, archived_at")
        .is("archived_at", null)
        .order("member_number", { ascending: false })
        .limit(200);

    if (term) {
        query = query.or(
            `full_name.ilike.%${term}%,membership_id.ilike.%${term}%,phone.ilike.%${term}%`
        );
    }

    const { data: members, error } = await query;

    return (
        <div>
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-semibold">Members</h1>
                <Link href="/admin/members/new" className="rounded bg-green-800 px-3 py-2 text-sm font-medium text-white">
                    Add member
                </Link>
            </div>

            <form className="mt-4">
                <input
                    name="q"
                    defaultValue={q}
                    placeholder="Search name, CBC-001 or mobile"
                    className="w-full max-w-md rounded border border-neutral-300 p-2"
                />
            </form>

            {error && <p className="mt-4 text-red-600">Could not load members.</p>}

            <div className="mt-4 overflow-x-auto rounded-lg bg-white shadow">
                <table className="w-full text-left text-sm">
                    <thead className="border-b bg-neutral-100">
                    <tr>
                        <th className="p-3">ID</th>
                        <th className="p-3">Name</th>
                        <th className="p-3">Mobile</th>
                        <th className="p-3">Status</th>
                        <th className="p-3">Expires</th>
                    </tr>
                    </thead>
                    <tbody>
                    {members?.map((m) => (
                        <tr key={m.id} className="border-b last:border-0">
                            <td className="p-3">
                                <Link className="underline" href={`/admin/members/${m.id}`}>
                                    {m.membership_id}
                                </Link>
                            </td>
                            <td className="p-3">{m.full_name}</td>
                            <td className="p-3">{m.phone}</td>
                            <td className="p-3 capitalize">{effectiveStatus(m)}</td>
                            <td className="p-3">{m.expires_on}</td>
                        </tr>
                    ))}
                    {members?.length === 0 && (
                        <tr><td className="p-3 text-neutral-500" colSpan={5}>No members found.</td></tr>
                    )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}