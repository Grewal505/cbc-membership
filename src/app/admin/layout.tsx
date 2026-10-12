import { requireAdmin } from "@/lib/auth";
import { logout } from "@/app/login/actions";

export default async function AdminLayout({
                                              children,
                                          }: {
    children: React.ReactNode;
}) {
    const user = await requireAdmin();

    return (
        <div className="min-h-screen bg-neutral-50">
            <header className="flex items-center justify-between border-b bg-white px-6 py-3">
                <span className="font-semibold">CBC Admin</span>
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