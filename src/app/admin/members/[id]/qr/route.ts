import QRCode from "qrcode";
import { requireAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { publicUrl } from "@/lib/urls";

export const dynamic = "force-dynamic";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const COLORS = { dark: "#031a11", light: "#ffffff" };

export async function GET(
    request: Request,
    ctx: { params: Promise<{ id: string }> }
) {
    await requireAdmin();

    const { id } = await ctx.params;
    if (!UUID.test(id)) return new Response("Not found", { status: 404 });

    const { searchParams } = new URL(request.url);
    const format = searchParams.get("format") === "svg" ? "svg" : "png";
    const size = Math.min(
        2048,
        Math.max(128, Number(searchParams.get("size")) || 512)
    );
    const download = searchParams.get("download") === "1";

    const db = createAdminClient();
    const { data: m } = await db
        .from("members")
        .select("membership_id, public_token")
        .eq("id", id)
        .maybeSingle();
    if (!m) return new Response("Not found", { status: 404 });

    const url = publicUrl(m.public_token);

    const headers: Record<string, string> = {
        "Cache-Control": "private, no-store",
    };
    if (download) {
        headers["Content-Disposition"] =
            `attachment; filename="${m.membership_id}-qr.${format}"`;
    }

    if (format === "svg") {
        const svg = await QRCode.toString(url, {
            type: "svg",
            margin: 2,
            errorCorrectionLevel: "Q",
            color: COLORS,
        });
        return new Response(svg, {
            headers: { ...headers, "Content-Type": "image/svg+xml; charset=utf-8" },
        });
    }

    const png = await QRCode.toBuffer(url, {
        type: "png",
        width: size,
        margin: 2,
        errorCorrectionLevel: "Q",
        color: COLORS,
    });
    return new Response(new Uint8Array(png), {
        headers: { ...headers, "Content-Type": "image/png" },
    });
}