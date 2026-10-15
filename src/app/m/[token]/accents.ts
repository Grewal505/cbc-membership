export const ACCENTS = [
    { id: "mint", label: "Mint", hue: 153 },
    { id: "ember", label: "Ember", hue: 18 },
    { id: "solar", label: "Solar", hue: 48 },
    { id: "ice", label: "Ice", hue: 200 },
    { id: "violet", label: "Violet", hue: 268 },
    { id: "rose", label: "Rose", hue: 335 },
] as const;

export type AccentId = (typeof ACCENTS)[number]["id"];

export const THEME_STORAGE_KEY = "cbc-theme";
export const ACCENT_STORAGE_KEY = "cbc-accent";