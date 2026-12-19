import { z } from "zod";
import { parseHttpsUrl } from "@/lib/resources";

function isIsoDate(v: string) {
    return (
        /^\d{4}-\d{2}-\d{2}$/.test(v) &&
        new Date(v + "T00:00:00Z").toISOString().slice(0, 10) === v
    );
}

export const announcementSchema = z
    .object({
        title: z
            .string()
            .trim()
            .min(2, "Enter a title")
            .max(80, "Title is too long (80 characters)"),
        body: z
            .string()
            .trim()
            .min(2, "Write the message")
            .max(500, "Keep the message under 500 characters"),
        link_url: z
            .string()
            .trim()
            .refine(
                (v) => v === "" || parseHttpsUrl(v) !== null,
                "Enter a secure link that starts with https://"
            )
            .transform((v) => (v === "" ? null : (parseHttpsUrl(v) as string))),
        link_label: z
            .string()
            .trim()
            .max(24, "Keep the button text under 24 characters")
            .transform((v) => (v === "" ? null : v)),
        expires_on: z
            .string()
            .trim()
            .refine((v) => v === "" || isIsoDate(v), "Enter a valid date")
            .transform((v) => (v === "" ? null : v)),
    })
    .transform((d) => ({
        ...d,
        // A button label means nothing without a link.
        link_label: d.link_url ? d.link_label : null,
    }));