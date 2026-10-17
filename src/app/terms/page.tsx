import type { Metadata } from "next";
import { LegalPage, Section } from "@/components/LegalPage";
import { LEGAL } from "@/lib/legal";

export const metadata: Metadata = { title: "Terms of use | CBC" };

export default function TermsPage() {
    return (
        <LegalPage title="Terms of use">
            <p>
                These terms apply when you use your {LEGAL.company} member page or
                card. By using them, you agree to these terms.
            </p>

            <Section title="Your membership">
                <p>
                    Your membership is personal to you. Its status (active, inactive,
                    suspended or expired) and validity dates are shown on your member
                    page, and the page always shows the current record, not a copy. When
                    a membership expires or is suspended, its benefits stop.
                </p>
            </Section>

            <Section title="Benefits and partner offers">
                <p>
                    Offers come from partner businesses and may change, end or carry their
                    own terms. A partner may decline an offer, for example if it has
                    expired or the terms are not met.
                </p>
            </Section>

            <Section title="Your member page and card">
                <ul className="list-disc space-y-1 pl-5">
                    <li>
                        The page shows membership status only. It is not proof of identity,
                        and a partner may ask for photo ID.
                    </li>
                    <li>Do not copy, share or sell your card or link to let someone else use your membership.</li>
                    <li>Do not try to access, change or disrupt the system or other members&apos; information.</li>
                </ul>
            </Section>

            <Section title="What you give us">
                <p>
                    Any details you ask us to show on your page, such as a display name or
                    tagline, must be lawful and not offensive or misleading. We may
                    change or remove anything that is not.
                </p>
            </Section>

            <Section title="Suspension">
                <p>
                    We may suspend or end a membership if these terms are broken or the
                    membership is misused. We will tell you if we do.
                </p>
            </Section>

            <Section title="Our responsibility">
                <p>
                    We work to keep the service available and accurate, but we cannot
                    promise it will always be uninterrupted or error-free. To the extent
                    the law allows, we are not responsible for indirect losses, or for
                    the products and services of partner businesses.
                </p>
            </Section>

            <Section title="Changes and law">
                <p>
                    We may update these terms and will change the date at the top when we
                    do. These terms are governed by the laws of India, and the courts at{" "}
                    {LEGAL.city} have jurisdiction.
                </p>
                <p>Questions: {LEGAL.contactEmail}.</p>
            </Section>
        </LegalPage>
    );
}