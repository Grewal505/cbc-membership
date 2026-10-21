import Link from "next/link";
import type { ReactNode } from "react";
import { LEGAL } from "@/lib/legal";

export function LegalPage({
                              title,
                              children,
                          }: {
    title: string;
    children: ReactNode;
}) {
    return (
        <main className="min-h-screen bg-[#031a11] px-6 py-10 text-[#e9fff5]">
            <div className="mx-auto max-w-2xl">
                <p className="font-mono text-sm text-[#7dffc4]">{LEGAL.company}</p>
                <h1 className="mt-2 text-4xl font-black tracking-tight">{title}</h1>
                <p className="mt-2 font-mono text-xs text-[#e9fff5]/60">
                    Last updated: {LEGAL.lastUpdated}
                </p>

                <div className="mt-8 space-y-8 text-[15px] leading-relaxed text-[#e9fff5]/90">
                    {children}
                </div>

                <nav
                    aria-label="Legal"
                    className="mt-12 flex flex-wrap gap-4 border-t border-[#7dffc4]/25 pt-6 text-sm"
                >
                    <Link href="/refunds" className="underline underline-offset-4">
                        Refund policy
                    </Link>
                    <Link href="/privacy" className="underline underline-offset-4">
                        Privacy policy
                    </Link>
                    <Link href="/cookies" className="underline underline-offset-4">
                        Cookie policy
                    </Link>
                    <Link href="/terms" className="underline underline-offset-4">
                        Terms of use
                    </Link>
                    <a
                        href={LEGAL.mainSite}
                        className="underline underline-offset-4"
                    >
                        cyberbuffet.in
                    </a>
                </nav>
            </div>
        </main>
    );
}

export function Section({
                            title,
                            children,
                        }: {
    title: string;
    children: ReactNode;
}) {
    return (
        <section>
            <h2 className="text-xl font-bold text-[#7dffc4]">{title}</h2>
            <div className="mt-2 space-y-3">{children}</div>
        </section>
    );
}