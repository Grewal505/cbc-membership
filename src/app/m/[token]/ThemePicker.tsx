"use client";

import { useSyncExternalStore, type CSSProperties } from "react";
import {
    ACCENTS,
    ACCENT_STORAGE_KEY,
    THEME_STORAGE_KEY,
    type AccentId,
} from "./accents";

function root() {
    return document.querySelector<HTMLElement>("[data-cbc-root]");
}

// Lets React follow the attributes that the page script and the buttons set.
function subscribe(onChange: () => void) {
    const el = root();
    if (!el) return () => {};
    const observer = new MutationObserver(onChange);
    observer.observe(el, {
        attributes: true,
        attributeFilter: ["data-theme", "data-accent"],
    });
    return () => observer.disconnect();
}

const getMode = () =>
    root()?.getAttribute("data-theme") === "light" ? "light" : "dark";
const getAccent = () => root()?.getAttribute("data-accent") ?? "mint";
const serverMode = () => "dark";
const serverAccent = () => "mint";

function remember(key: string, value: string) {
    try {
        localStorage.setItem(key, value);
    } catch {
        // Storage can be blocked; the choice still applies for this visit.
    }
}

export default function ThemePicker() {
    const mode = useSyncExternalStore(subscribe, getMode, serverMode);
    const accent = useSyncExternalStore(subscribe, getAccent, serverAccent);
    const current = ACCENTS.find((a) => a.id === accent) ?? ACCENTS[0];

    function setMode(next: "dark" | "light") {
        root()?.setAttribute("data-theme", next);
        remember(THEME_STORAGE_KEY, next);
    }

    function setAccent(id: AccentId, hue: number) {
        const el = root();
        if (!el) return;
        el.setAttribute("data-accent", id);
        el.style.setProperty("--h", String(hue));
        remember(ACCENT_STORAGE_KEY, id);
    }

    return (
        <details className="cbc-pick">
            <summary>
                <span className="cbc-pick-dot" aria-hidden="true" />
                theme
            </summary>

            <div className="cbc-pick-panel">
                <p className="cbc-pick-title">accent: {current.label.toLowerCase()}</p>
                <div className="cbc-swatches" role="group" aria-label="Accent color">
                    {ACCENTS.map((a) => (
                        <button
                            key={a.id}
                            type="button"
                            className="cbc-sw"
                            style={{ "--sw": a.hue } as CSSProperties}
                            aria-label={a.label}
                            aria-pressed={accent === a.id}
                            onClick={() => setAccent(a.id, a.hue)}
                        />
                    ))}
                </div>

                <p className="cbc-pick-title cbc-pick-gap">mode</p>
                <div className="cbc-modes" role="group" aria-label="Dark or light mode">
                    <button
                        type="button"
                        className="cbc-mode"
                        aria-pressed={mode === "dark"}
                        onClick={() => setMode("dark")}
                    >
                        dark
                    </button>
                    <button
                        type="button"
                        className="cbc-mode"
                        aria-pressed={mode === "light"}
                        onClick={() => setMode("light")}
                    >
                        light
                    </button>
                </div>
            </div>
        </details>
    );
}