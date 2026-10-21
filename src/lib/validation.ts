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

function isIsoDate(v: string) {
    return (
        /^\d{4}-\d{2}-\d{2}$/.test(v) &&
        new Date(v + "T00:00:00Z").toISOString().slice(0, 10) === v
    );
}

export const editSchema = memberSchema
    .extend({
        status: z.enum(["active", "inactive", "expired", "suspended"]),
        activated_on: z.string().refine(isIsoDate, "Enter a valid date"),
        expires_on: z.string().refine(isIsoDate, "Enter a valid date"),
        display_name: z
            .string()
            .trim()
            .max(60, "Display name is too long")
            .transform((v) => v || null),
        tagline: z
            .string()
            .trim()
            .max(160, "Tagline must be 160 characters or fewer")
            .transform((v) => v || null),
    })
    .refine((d) => d.expires_on >= d.activated_on, {
        message: "Expiry must be on or after the activation date",
        path: ["expires_on"],
    });


export const joinSchema = memberSchema.extend({
    consent: z.literal("on", { message: "Please tick the box to continue" }),
});