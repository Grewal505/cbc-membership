import Link from "next/link";

export default function AdminNotFound() {
    return (
        <div className="max-w-md">
            <h1 className="text-2xl font-semibold">Not found</h1>
            <p className="mt-2 text-neutral-600">
                That member or page doesn&apos;t exist.
            </p>
            <Link href="/admin/members" className="mt-4 inline-block underline">
                Back to members
            </Link>
        </div>
    );
}