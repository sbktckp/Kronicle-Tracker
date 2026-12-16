export const DOMAINS: Record<string, string> = { tech: "Tech", graphics: "Graphics + Broadcasting", outreach: "Outreach + Social Media" };
export const RESULTS: Record<string, string> = { break: "Break", octo: "Octofinals", quarter: "Quarterfinals", semi: "Semifinals", final: "Finals", win: "Win" };
export const CATEGORIES: Record<string, string> = { novice: "Novice", open: "Open", adjudication: "Adjudication" };
export const when = (iso: string) => new Date(iso).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" });
export const day = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { dateStyle: "medium", timeZone: "Asia/Kolkata" });
