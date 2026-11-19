"use client";

import { useState } from "react";

export default function CopyButton({ text, label }: { text: string; label: string }) {
    const [copied, setCopied] = useState(false);

    return (
        <button
            type="button"
            onClick={async () => {
                try {
                    await navigator.clipboard.writeText(text);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 1500);
                } catch {
                    // Clipboard can be blocked; the text is still visible to copy by hand.
                }
            }}
            className="shrink-0 rounded border border-[color:var(--pay-accent)] px-2 py-1 text-xs text-[color:var(--pay-ink)]"
        >
            {copied ? "Copied" : label}
        </button>
    );
}