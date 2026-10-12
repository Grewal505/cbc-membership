import Link from "next/link";

export default function AdminHome() {
    return (
        <div>
            <h1 className="text-2xl font-semibold">Dashboard</h1>
            <div className="mt-4 flex gap-3">
                <Link href="/admin/members" className="rounded bg-green-800 px-4 py-2 text-white">Members</Link>
                <Link href="/admin/members/new" className="rounded border px-4 py-2">Add member</Link>
            </div>
        </div>
    );
}