import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import EditForm from "./EditForm";

export const dynamic = "force-dynamic";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function EditMemberPage({
                                                 params,
                                             }: {
    params: Promise<{ id: string }>;
}) {
    await requireAdmin();
    const { id } = await params;
    if (!UUID.test(id)) notFound();

    const db = createAdminClient();
    const { data: m } = await db
        .from("members")
        .select("id, full_name, email, phone, status, activated_on, expires_on, display_name, tagline")
        .eq("id", id)
        .maybeSingle();
    if (!m) notFound();

    return (
        <div className="max-w-md space-y-4">
            <h1 className="text-2xl font-semibold">Edit member</h1>
            <EditForm member={m} />
            <Link href={`/admin/members/${id}`} className="underline">Cancel</Link>
        </div>
    );
}