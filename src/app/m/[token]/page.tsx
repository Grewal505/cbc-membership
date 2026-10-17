import type { Metadata } from "next";
import { notFound } from "next/navigation";
import "@fontsource/anton/400.css";
import "@fontsource/jetbrains-mono/400.css";
import "@fontsource/jetbrains-mono/500.css";
import "@fontsource/jetbrains-mono/700.css";
import { createAdminClient } from "@/lib/supabase/admin";
import { effectiveStatus, todayIST, type EffectiveStatus } from "@/lib/status";
import ThemePicker from "./ThemePicker";
import { ACCENTS, ACCENT_STORAGE_KEY, THEME_STORAGE_KEY } from "./accents";
import "./member.css";
import Link from "next/link";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
    title: "CBC Membership",
    robots: { index: false, follow: false },
};

const TOKEN = /^[A-Za-z0-9]{12}$/;

const STATUS_UI: Record<
    EffectiveStatus,
    { label: string; message: string; tone: "ok" | "warn" | "bad" }
> = {
    active: { label: "Active", message: "This membership is active.", tone: "ok" },
    expired: {
        label: "Expired",
        message: "This membership has expired. Contact CBC to renew.",
        tone: "bad",
    },
    suspended: {
        label: "Suspended",
        message: "This membership is restricted. Contact CBC for help.",
        tone: "bad",
    },
    inactive: {
        label: "Inactive",
        message: "This membership is currently inactive.",
        tone: "warn",
    },
    archived: {
        label: "Inactive",
        message: "This membership is currently inactive.",
        tone: "warn",
    },
};

// Applies the saved mode and accent before the page paints, so there is no flash.
// Only values from the allowed list are accepted.
const accentHues = Object.fromEntries(ACCENTS.map((a) => [a.id, a.hue]));
const themeScript = `try{var r=document.querySelector("[data-cbc-root]");var t=localStorage.getItem("${THEME_STORAGE_KEY}");if(t==="light"||t==="dark"){r.setAttribute("data-theme",t)}var a=localStorage.getItem("${ACCENT_STORAGE_KEY}");var h=${JSON.stringify(accentHues)};if(a&&Object.prototype.hasOwnProperty.call(h,a)){r.setAttribute("data-accent",a);r.style.setProperty("--h",String(h[a]))}}catch(e){}`;

function formatDate(iso: string) {
    return new Date(iso + "T00:00:00Z").toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        timeZone: "UTC",
    });
}

function daysBetween(from: string, to: string) {
    return Math.round(
        (Date.parse(to + "T00:00:00Z") - Date.parse(from + "T00:00:00Z")) /
        86_400_000
    );
}

function Circuit() {
    return (
        <svg
            className="cbc-circuit"
            viewBox="0 0 400 520"
            preserveAspectRatio="xMidYMid slice"
            aria-hidden="true"
            focusable="false"
        >
            <g
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
            >
                <path d="M0 80h70l30 30h90" />
                <path d="M400 150h-60l-24 24H230v40" />
                <path d="M0 300h40l24-24h80v-50" />
                <path d="M400 380h-90l-30 30H180" />
                <path d="M60 520v-60l30-30h60" />
                <path d="M330 0v50l24 24h46" />
            </g>
            <g fill="currentColor">
                <circle cx="190" cy="110" r="4" />
                <circle cx="230" cy="214" r="4" />
                <circle cx="144" cy="226" r="4" />
                <circle cx="180" cy="410" r="4" />
                <circle cx="150" cy="430" r="4" />
                <circle cx="400" cy="74" r="4" />
            </g>
        </svg>
    );
}

const WORDS = ["community", "connect", "grow", "community", "connect", "grow"];

function Tape() {
    return (
        <div className="cbc-tape" aria-hidden="true">
            <div className="cbc-tape-track">
                {[0, 1, 2, 3].map((g) => (
                    <div key={g} className="cbc-tape-group">
                        {WORDS.map((w, i) => (
                            <span key={i}>{w} //</span>
                        ))}
                    </div>
                ))}
            </div>
        </div>
    );
}

export default async function MemberPage({
                                             params,
                                         }: {
    params: Promise<{ token: string }>;
}) {
    const { token } = await params;
    if (!TOKEN.test(token)) notFound();

    const db = createAdminClient();
    const { data: m } = await db
        .from("members")
        .select(
            "membership_id, full_name, display_name, tagline, status, activated_on, expires_on, archived_at"
        )
        .eq("public_token", token)
        .maybeSingle();

    if (!m) notFound();

    const status = effectiveStatus(m);
    const ui = STATUS_UI[status];
    const name = m.display_name?.trim() || m.full_name;

    const total = Math.max(daysBetween(m.activated_on, m.expires_on), 1);
    const left = Math.max(daysBetween(todayIST(), m.expires_on), 0);
    const pct =
        status === "active" ? Math.min(100, Math.round((left / total) * 100)) : 0;
    const leftLabel =
        left === 0 ? "last day" : left === 1 ? "1 day left" : `${left} days left`;

    return (
        <div
            className="cbc"
            data-cbc-root
            data-theme="dark"
            data-accent="mint"
            suppressHydrationWarning
        >
            <script dangerouslySetInnerHTML={{ __html: themeScript }} />

            <div className="cbc-wrap">
                <header className="cbc-top">
                    <div className="cbc-brand">
                        {/* To use your real logo later, replace this block with an <img> from /public */}
                        <span className="cbc-mark">CBC</span>
                        <span className="cbc-brand-name">
              cyber buffet
              <br />
              club
            </span>
                    </div>
                    <ThemePicker />
                </header>

                <main>
                    <article className="cbc-card" aria-label="Membership card">
                        <Circuit />
                        <div className="cbc-card-top">
                            <div className="cbc-card-tag">
                                <span>membership card</span>
                                <span>tap to verify</span>
                            </div>
                            <h1
                                className={`cbc-name${name.length > 22 ? " cbc-name--long" : ""}`}
                            >
                                {name}
                            </h1>
                            {m.tagline && <p className="cbc-tagline">{m.tagline}</p>}
                        </div>

                        <div className="cbc-perf" aria-hidden="true" />

                        <div className="cbc-card-bottom">
                            <div>
                                <p className="cbc-id-label">member id</p>
                                <p className="cbc-id">{m.membership_id}</p>
                            </div>
                            <div className="cbc-valid-row">
                <span>
                  from <strong>{formatDate(m.activated_on)}</strong>
                </span>
                                <span>
                  {status === "expired" ? "expired" : "until"}{" "}
                                    <strong>{formatDate(m.expires_on)}</strong>
                </span>
                            </div>
                            {status === "active" && (
                                <div>
                                    <div className="cbc-bar" role="img" aria-label={leftLabel}>
                                        <span style={{ width: `${pct}%` }} />
                                    </div>
                                    <p className="cbc-left">{leftLabel}</p>
                                </div>
                            )}
                        </div>
                    </article>

                    <div className="cbc-stamp-row">
            <span className="cbc-stamp" data-tone={ui.tone} aria-hidden="true">
              {ui.label}
            </span>
                    </div>

                    <section
                        className="cbc-term"
                        data-tone={ui.tone}
                        aria-label="Verification result"
                    >
                        <p className="cbc-term-cmd">
                            <b>$</b> cbc verify {m.membership_id}
                        </p>
                        <dl>
                            <div className="cbc-term-row">
                                <dt>status</dt>
                                <dd className="cbc-term-status">{ui.label.toLowerCase()}</dd>
                            </div>
                            <div className="cbc-term-row">
                                <dt>valid</dt>
                                <dd>
                                    {formatDate(m.activated_on)} to {formatDate(m.expires_on)}
                                </dd>
                            </div>
                        </dl>
                        <p className="cbc-term-note">{ui.message}</p>
                    </section>

                    <Tape />

                    <footer className="cbc-foot">
                        <p className="cbc-slogan">More than a club. It&apos;s a community.</p>
                        <a
                            className="cbc-link"
                            href="https://cyberbuffet.in"
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            Visit cyberbuffet.in
                        </a>
                        <p className="cbc-fine">
                            This page shows membership status only. It is not proof of
                            identity.
                        </p>
                        <nav className="cbc-legal" aria-label="Legal">
                            <Link href="/privacy">Privacy</Link>
                            <Link href="/cookies">Cookies</Link>
                            <Link href="/terms">Terms</Link>
                        </nav>
                    </footer>
                </main>
            </div>
        </div>
    );
}