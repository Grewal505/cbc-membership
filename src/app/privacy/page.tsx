import type { Metadata } from "next";
import { LegalPage, Section } from "@/components/LegalPage";
import { LEGAL } from "@/lib/legal";

export const metadata: Metadata = { title: "Privacy policy | CBC" };

export default function PrivacyPage() {
    return (
        <LegalPage title="Privacy policy">
            <p>
                This policy explains what personal information {LEGAL.company} (&quot;CBC&quot;,
                &quot;we&quot;) collects about members, why we collect it, and the choices you have.
            </p>

            <Section title="Who we are">
                <p>
                    {LEGAL.company}, {LEGAL.address}. For anything in this policy, write
                    to {LEGAL.contactEmail}.
                </p>
            </Section>

            <Section title="What we collect">
                <ul className="list-disc space-y-1 pl-5">
                    <li>Your full name, email address and mobile number, which we record when you join.</li>
                    <li>Your membership details: membership ID, plan, status, start date and expiry date.</li>
                    <li>Optional profile details you ask us to add, such as a display name or a short tagline.</li>
                    <li>
                        Basic technical data, such as IP address, browser type and time of
                        visit, which our hosting provider records in server logs.
                    </li>
                    <li>
                        Your theme choices (dark or light mode and accent color), which stay
                        in your own browser and are not sent to us.
                    </li>
                </ul>
            </Section>

            <Section title="Why we use it">
                <ul className="list-disc space-y-1 pl-5">
                    <li>To create and manage your membership and your member page.</li>
                    <li>To show your current status, so that partners can see whether a membership is valid.</li>
                    <li>To contact you about your membership, such as renewals.</li>
                    <li>To keep the service secure and fix problems.</li>
                </ul>
                <p>We do not sell your information and we do not use it for advertising.</p>
            </Section>

            <Section title="What your public member page shows">
                <p>
                    Your member page is reached through a link, which is also stored on
                    your NFC card. Anyone who has the link can open the page. It shows
                    your name (or display name), tagline if you have one, membership ID,
                    status and validity dates. It does <strong>not</strong> show your
                    email address or mobile number.
                </p>
                <p>
                    Because the link can be copied, the page shows membership status only.
                    It is not proof of identity, and we may ask you to share the link
                    only with people you trust.
                </p>
            </Section>

            <Section title="Who handles your data for us">
                <ul className="list-disc space-y-1 pl-5">
                    <li>Vercel, which hosts the website.</li>
                    <li>
                        Supabase, which stores our database and handles administrator
                        logins. Our database is hosted in the {LEGAL.dbRegion} region.
                    </li>
                </ul>
                <p>
                    These providers process data on our behalf and only to run the
                    service. Depending on their systems, some processing may happen on
                    servers outside India.
                </p>
            </Section>

            <Section title="How long we keep it">
                <p>
                    We keep your record while you are a member and afterwards so that we
                    can handle renewals and keep our own records. You can ask us to delete
                    it at any time (see below).
                </p>
            </Section>

            <Section title="Your choices and rights">
                <p>You can ask us to:</p>
                <ul className="list-disc space-y-1 pl-5">
                    <li>show you the information we hold about you;</li>
                    <li>correct anything that is wrong or out of date;</li>
                    <li>delete your information, or stop using it, and withdraw your consent;</li>
                    <li>answer a complaint about how we handle your data.</li>
                </ul>
                <p>
                    Email {LEGAL.contactEmail}. If you are not satisfied with our answer,
                    you may also approach the Data Protection Board of India.
                </p>
            </Section>

            <Section title="Members under 18">
                <p>
                    Memberships are for people aged 18 or over, or for younger members
                    whose parent or legal guardian has agreed to the membership on their
                    behalf.
                </p>
            </Section>

            <Section title="Security">
                <p>
                    Member data is stored in a protected database, administrator access
                    requires a login, and the site uses HTTPS. No system is completely
                    secure, so we cannot promise absolute protection. If a breach affects
                    you, we will tell you.
                </p>
            </Section>

            <Section title="Changes to this policy">
                <p>
                    If we change this policy, we will update the date at the top of this
                    page.
                </p>
            </Section>
        </LegalPage>
    );
}