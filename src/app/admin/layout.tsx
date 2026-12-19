import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { logout } from "@/app/login/actions";

export default async function AdminLayout({
                                              children,
                                          }: {
    children: React.ReactNode;
}) {
    const user = await requireAdmin();

    const db = createAdminClient();
    const { count } = await db
        .from("applications")
        .select("*", { count: "exact", head: true })
        .eq("status", "payment_submitted");

    return (
        <div className="min-h-screen bg-neutral-50">
            <header className="flex flex-wrap items-center justify-between gap-3 border-b bg-white px-6 py-3">
                <nav className="flex items-center gap-5 text-sm">
                    <span className="font-semibold">CBC Admin</span>
                    <Link href="/admin" className="underline-offset-4 hover:underline">
                        Dashboard
                    </Link>
                    <Link href="/admin/members" className="underline-offset-4 hover:underline">
                        Members
                    </Link>
                    <Link href="/admin/payments" className="underline-offset-4 hover:underline">
                        Payments
                        {count ? (
                            <span className="ml-1 rounded-full bg-green-800 px-2 py-0.5 text-xs text-white">
                {count}
              </span>
                        ) : null}
                    </Link>
                    <Link href="/admin/offers" className="underline-offset-4 hover:underline">
                        Offers
                    </Link>

                    <Link href="/admin/downloads" className="underline-offset-4 hover:underline">
                        Downloads
                    </Link>

                    <Link href="/admin/announcements" className="underline-offset-4 hover:underline">
                        Announcements
                    </Link>
                </nav>
                <div className="flex items-center gap-4 text-sm">
                    <span className="text-neutral-600">{user.email}</span>
                    <form action={logout}>
                        <button type="submit" className="underline">
                            Log out
                        </button>
                    </form>
                </div>
            </header>
            <div className="p-6">{children}</div>
        </div>
    );
}