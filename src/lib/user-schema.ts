import { z } from "zod";
import { roles } from "./permissions";

export const inviteSchema = z.object({
  name: z.string().trim().min(2, "Enter their name").max(100),
  email: z.string().trim().toLowerCase().pipe(z.email("Enter an email address like name@pomerelle.com")),
  role: z.enum(roles, { error: "Pick a role" }),
});
export type InviteInput = z.infer<typeof inviteSchema>;

export const roleChangeSchema = z.object({ role: z.enum(roles, { error: "Pick a role" }) });
