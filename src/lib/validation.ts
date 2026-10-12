import { z } from "zod";

export function normalizePhone(raw: string) {
    let d = raw.replace(/[\s\-().]/g, "");
    if (d.startsWith("+91")) d = d.slice(3);
    else if (d.length === 12 && d.startsWith("91")) d = d.slice(2);
    else if (d.length === 11 && d.startsWith("0")) d = d.slice(1);
    return d;
}

export const memberSchema = z.object({
    full_name: z
        .string()
        .trim()
        .min(2, "Name must be at least 2 characters")
        .max(100, "Name is too long"),
    email: z
        .string()
        .trim()
        .toLowerCase()
        .email("Enter a valid email address"),
    phone: z
        .string()
        .transform(normalizePhone)
        .refine((v) => /^[6-9]\d{9}$/.test(v), "Enter a valid 10-digit mobile number"),
});