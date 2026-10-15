export const dynamic = "force-dynamic";

export function GET() {
    return Response.json({
        url: !!process.env.NEXT_PUBLIC_SUPABASE_URL,
        publishable: !!process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
        secret: !!process.env.SUPABASE_SECRET_KEY,
        site: !!process.env.NEXT_PUBLIC_SITE_URL,
    });
}