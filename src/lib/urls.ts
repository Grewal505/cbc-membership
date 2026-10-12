export function publicUrl(token: string) {
    const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
    return `${base}/m/${token}`;
}