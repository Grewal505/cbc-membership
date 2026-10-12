export type EffectiveStatus =
    | "active"
    | "inactive"
    | "expired"
    | "suspended"
    | "archived";

export function todayIST() {
    return new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
}

export function effectiveStatus(m: {
    status: string;
    expires_on: string;
    archived_at: string | null;
}): EffectiveStatus {
    if (m.archived_at) return "archived";
    if (m.status === "active" && m.expires_on < todayIST()) return "expired";
    return m.status as EffectiveStatus;
}