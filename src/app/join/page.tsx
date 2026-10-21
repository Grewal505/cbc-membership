import type { Metadata } from "next";
import { createAdminClient } from "@/lib/supabase/admin";
import JoinForm from "./JoinForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Join CBC" };

export default async function JoinPage() {
    const db = createAdminClient();
    const { data: plan } = await db
        .from("membership_plans")
        .select("price_inr, duration_months")
        .eq("is_default", true)
        .maybeSingle();

    return (
        <main className="min-h-screen bg-[#031a11] px-6 py-10 text-[#e9fff5]">
            <div className="mx-auto max-w-md">
                <p className="font-mono text-sm text-[#7dffc4]">Cyber Buffet Club</p>
                <h1 className="mt-2 text-4xl font-black tracking-tight">Join CBC</h1>

                {plan ? (
                    <>
                        <p className="mt-3 text-[#e9fff5]/80">
                            Membership is ₹{plan.price_inr} for {plan.duration_months} months.
                            Fill in your details, then pay by UPI on the next page.
                        </p>
                        <JoinForm />
                    </>
                ) : (
                    <p className="mt-6">Joining is unavailable right now. Please try again later.</p>
                )}
            </div>
        </main>
    );
}