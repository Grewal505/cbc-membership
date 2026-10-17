import type { Metadata } from "next";
import { LegalPage, Section } from "@/components/LegalPage";
import { LEGAL } from "@/lib/legal";

export const metadata: Metadata = { title: "Cookie policy | CBC" };

export default function CookiesPage() {
    return (
        <LegalPage title="Cookie policy">
            <p>
                Cookies are small files that a website saves in your browser. This page
                explains what {LEGAL.company} uses, and what we do not use.
            </p>

            <Section title="Cookies we use">
                <p>
                    <strong>Administrator login (essential).</strong> When a CBC
                    administrator signs in, our login provider (Supabase) saves a session
                    cookie, usually with a name that starts with{" "}
                    <code className="font-mono text-[#7dffc4]">sb-</code>, so the
                    administrator stays signed in. It is removed when they log out or
                    the session ends. It is never set when you open a member page.
                </p>
                <p>
                    <strong>Member pages.</strong> Opening a member page does not set any
                    cookies.
                </p>
            </Section>

            <Section title="Settings stored in your browser">
                <p>
                    If you choose a dark or light mode or an accent color on a member
                    page, your browser stores the choice so it can be remembered next
                    time. This uses your browser&apos;s local storage, not cookies. It is
                    saved under the names{" "}
                    <code className="font-mono text-[#7dffc4]">cbc-theme</code> and{" "}
                    <code className="font-mono text-[#7dffc4]">cbc-accent</code>, stays
                    on your device and is not sent to us.
                </p>
            </Section>

            <Section title="What we do not use">
                <ul className="list-disc space-y-1 pl-5">
                    <li>No advertising cookies.</li>
                    <li>No analytics or tracking tools.</li>
                    <li>No social media trackers.</li>
                </ul>
                <p>
                    Because we only use what is needed to run the site, we do not show a
                    cookie banner. If we add analytics or anything similar later, we will
                    update this page and ask for your choice first.
                </p>
            </Section>

            <Section title="Other websites">
                <p>
                    Links to other websites, including {LEGAL.mainSite}, open sites with
                    their own cookie policies.
                </p>
            </Section>

            <Section title="Controlling cookies">
                <p>
                    You can delete or block cookies in your browser settings. Clearing
                    your browser data also resets your theme choices. Blocking the
                    essential cookie only affects administrator login.
                </p>
                <p>Questions: {LEGAL.contactEmail}.</p>
            </Section>
        </LegalPage>
    );
}