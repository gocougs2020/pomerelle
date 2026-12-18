export class AuthError extends Error {
  constructor(public readonly reason: "unauthenticated" | "forbidden") {
    super(reason === "unauthenticated" ? "Please sign in again." : "Your role doesn't allow this.");
    this.name = "AuthError";
  }
}

/** What every admin Server Action returns, so forms can show one consistent message. */
export type ActionResult<T = undefined> =
  | { ok: true; message?: string; data?: T }
  | { ok: false; message: string; fieldErrors?: Record<string, string> };

export function actionError(err: unknown): { ok: false; message: string } {
  if (err instanceof AuthError) return { ok: false, message: err.message };
  console.error(err);
  return { ok: false, message: "That didn't save because of a server problem. Your changes are still here; try again." };
}

/** Flattens a Zod error into one message per field. */
export function fieldErrorsFrom(issues: { path: PropertyKey[]; message: string }[]): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of issues) {
    const key = String(issue.path[0] ?? "form");
    out[key] ??= issue.message;
  }
  return out;
}
