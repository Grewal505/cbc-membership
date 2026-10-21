import type { Metadata } from "next";
import { LegalPage, Section } from "@/components/LegalPage";
import { LEGAL } from "@/lib/legal";

export const metadata: Metadata = { title: "Refund policy | CBC" };

export default function RefundsPage() {
    return (
        <LegalPage title="Refund and cancellation policy">
            <p>
                This explains what happens if you pay for a {LEGAL.company} membership
                and need to change or cancel it.
            </p>

            <Section title="Membership fee">
                <p>
                    The fee and length of membership are shown on the join page before you
                    pay. Your membership starts when we confirm your payment.
                </p>
            </Section>

            <Section title="When we refund">
                <ul className="list-disc space-y-1 pl-5">
                    <li>You were charged more than once for the same membership.</li>
                    <li>You paid, but we could not activate your membership.</li>
                    <li>You paid the wrong amount and we could not apply it.</li>
                </ul>
                <p>
                    Once a membership is active, we do not refund the fee, and we do not
                    give partial refunds for unused months.
                </p>
            </Section>

            <Section title="How to ask">
                <p>
                    Email {LEGAL.contactEmail} within 7 days of paying, with your
                    reference code and your UPI transaction reference. Approved refunds
                    go back to the account you paid from, usually within 10 working days.
                </p>
            </Section>

            <Section title="If money left your account but nothing happened">
                <p>
                    Banks often reverse failed UPI payments automatically. If it has not
                    come back after a few days, contact us with your reference code and
                    we will help.
                </p>
            </Section>

            <Section title="Cancelling">
                <p>
                    You can stop at any time by not renewing. Your membership then ends on
                    its expiry date.
                </p>
            </Section>
        </LegalPage>
    );
}