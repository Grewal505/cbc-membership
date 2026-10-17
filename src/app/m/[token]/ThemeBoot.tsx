"use client";

import { useLayoutEffect } from "react";
import { ACCENTS, ACCENT_STORAGE_KEY, THEME_STORAGE_KEY } from "./accents";

// Restores the member's saved mode and accent when the page appears.
export default function ThemeBoot() {
    useLayoutEffect(() => {
        const root = document.querySelector<HTMLElement>("[data-cbc-root]");
        if (!root) return;
        try {
            const mode = localStorage.getItem(THEME_STORAGE_KEY);
            if (mode === "light" || mode === "dark") {
                root.setAttribute("data-theme", mode);
            }
            const accent = ACCENTS.find(
                (a) => a.id === localStorage.getItem(ACCENT_STORAGE_KEY)
            );
            if (accent) {
                root.setAttribute("data-accent", accent.id);
                root.style.setProperty("--h", String(accent.hue));
            }
        } catch {
            // Storage can be blocked; the default theme is used.
        }
    }, []);

    return null;
}