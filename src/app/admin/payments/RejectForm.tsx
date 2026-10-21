"use client";

export default function RejectForm({
                                       id,
                                       action,
                                   }: {
    id: string;
    action: (formData: FormData) => void | Promise<void>;
}) {
    return (
        <form
            action={action}
            onSubmit={(e) => {
                if (
                    !window.confirm(
                        "Reject this payment? The member will see your reason on their payment page."
                    )
                ) {
                    e.preventDefault();
                }
            }}
            className="flex flex-wrap items-end gap-2"
        >
            <input type="hidden" name="id" value={id} />
            <label className="text-sm">
                Reason (shown to the member)
                <input
                    name="reason"
                    required
                    minLength={3}
                    maxLength={300}
                    className="mt-1 block w-64 rounded border border-neutral-300 p-2"
                />
            </label>
            <button
                type="submit"
                className="rounded border border-red-400 px-3 py-2 text-sm text-red-700"
            >
                Reject
            </button>
        </form>
    );
}