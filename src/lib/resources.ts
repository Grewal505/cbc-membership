import { z } from "zod";

// Accepts only plain https links to real websites.
export function parseHttpsUrl(raw: string): string | null {
    const s = raw.trim();
    if (!s || s.length > 300) return null;

    let u: URL;
    try {
        u = new URL(s);
    } catch {
        return null;
    }

    if (u.protocol !== "https:") return null;
    if (u.username || u.password) return null;

    const host = u.hostname.toLowerCase();
    if (
        !host.includes(".") ||
        host.startsWith("[") ||
        host.endsWith(".local") ||
        /^\d{1,3}(\.\d{1,3}){3}$/.test(host)
    ) {
        return null;
    }
    return u.href;
}

const optionalText = (max: number, message: string) =>
    z
        .string()
        .trim()
        .max(max, message)
        .transform((v) => (v === "" ? null : v));

export const resourceSchema = z.object({
    title: z
        .string()
        .trim()
        .min(2, "Enter a title")
        .max(80, "Title is too long (80 characters)"),
    description: optionalText(300, "Description is too long (300 characters)"),
    url: z
        .string()
        .trim()
        .refine(
            (v) => parseHttpsUrl(v) !== null,
            "Enter a secure link that starts with https://"
        )
        .transform((v) => parseHttpsUrl(v) as string),
    button_label: z
        .string()
        .trim()
        .max(24, "Keep the button text under 24 characters")
        .transform((v) => (v === "" ? "Download" : v)),
    made_by: optionalText(80, "Name is too long (80 characters)"),
    sort_order: z.coerce
        .number()
        .int("Use a whole number")
        .min(0, "Use 0 or more")
        .max(999, "Use 999 or less"),
});