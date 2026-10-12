"use client";

export default function ConfirmForm({
                                        action, id, message, label, danger = false,
                                    }: {
    action: (formData: FormData) => void | Promise<void>;
    id: string;
    message: string;
    label: string;
    danger?: boolean;
}) {
    return (
        <form
            action={action}
            onSubmit={(e) => {
                if (!window.confirm(message)) e.preventDefault();
            }}
        >
            <input type="hidden" name="id" value={id} />
            <button
                type="submit"
                className={`rounded border px-3 py-1 text-sm ${
                    danger ? "border-red-400 text-red-700" : "border-neutral-300"
                }`}
            >
                {label}
            </button>
        </form>
    );
}