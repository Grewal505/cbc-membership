import { z } from "zod";

function isIsoDate(v: string) {
    return (
        /^\d{4}-\d{2}-\d{2}$/.test(v) &&
        new Date(v + "T00:00:00Z").toISOString().slice(0, 10) === v
    );
}

const optionalText = (max: number, message: string) =>
    z
        .string()
        .trim()
        .max(max, message)
        .transform((v) => (v === "" ? null : v));

const optionalDate = z
    .string()
    .trim()
    .refine((v) => v === "" || isIsoDate(v), "Enter a valid date")
    .transform((v) => (v === "" ? null : v));

export const offerSchema = z
    .object({
        partner_name: z
            .string()
            .trim()
            .min(2, "Enter the partner name")
            .max(80, "Partner name is too long"),
        title: z
            .string()
            .trim()
            .min(2, "Enter the offer, for example 15% off")
            .max(60, "Keep the offer short (60 characters)"),
        description: optionalText(300, "Description is too long"),
        terms: optionalText(300, "Terms are too long"),
        starts_on: optionalDate,
        expires_on: optionalDate,
        sort_order: z.coerce
            .number()
            .int("Use a whole number")
            .min(0, "Use 0 or more")
            .max(999, "Use 999 or less"),
    })
    .refine(
        (d) => !d.starts_on || !d.expires_on || d.expires_on >= d.starts_on,
        { message: "End date must be on or after the start date", path: ["expires_on"] }
    );

export const eventSchema = z.object({
    title: z
        .string()
        .trim()
        .min(2, "Enter the event name")
        .max(80, "Event name is too long"),
    description: optionalText(300, "Description is too long"),
    event_date: z.string().trim().refine(isIsoDate, "Enter a valid date"),
    start_time: z
        .string()
        .trim()
        .refine(
            (v) => v === "" || /^([01]\d|2[0-3]):[0-5]\d$/.test(v),
            "Use a time like 18:30"
        )
        .transform((v) => (v === "" ? null : v)),
    venue: optionalText(100, "Venue is too long"),
});