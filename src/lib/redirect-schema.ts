import { z } from "zod";

const path = z
  .string()
  .trim()
  .min(2, "Enter a path that starts with /")
  .max(300)
  .regex(/^\/[^\s?#]*$/, "Enter just the path, starting with / (no domain, spaces, ? or #)")
  .transform((p) => (p.length > 1 ? p.replace(/\/+$/, "") : p).toLowerCase());

export const redirectSchema = z
  .object({
    fromPath: path,
    destination: z
      .string()
      .trim()
      .min(1, "Enter where it should go")
      .max(500)
      .refine(
        (v) => /^\/[^\s]*$/.test(v) || /^https:\/\/[^\s]+$/.test(v),
        "Enter a path on this site (like /tickets) or a full https:// link",
      ),
    permanent: z.boolean().default(true),
    enabled: z.boolean().default(true),
    note: z.string().trim().max(300).optional().default(""),
  })
  .refine((r) => r.fromPath !== r.destination.toLowerCase(), { path: ["destination"], message: "A page can't redirect to itself" });
export type RedirectInput = z.infer<typeof redirectSchema>;

/** Paths the site itself uses. A redirect on one would hide a real page. */
export const reservedPrefixes = ["/admin", "/api", "/_next", "/news", "/events"];
