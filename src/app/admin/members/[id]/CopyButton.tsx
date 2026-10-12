"use client";

import { useState } from "react";

export default function CopyButton({ text, label }: { text: string; label: string }) {
    const [copied, setCopied] = useState(false);

    return (
        <button
            type="button"
            onClick={async () => {
                await navigator.clipboard.writeText(text);
                setCopied(true);
                setTimeout(() => setCopied(false), 1500);
            }}
            className="rounded border border-neutral-300 px-3 py-1 text-sm"
        >
            {copied ? "Copied!" : label}
        </button>
    );
}