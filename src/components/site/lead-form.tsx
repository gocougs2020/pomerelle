"use client";

import { useEffect, useId, useRef, useState, useTransition } from "react";
import type { ZodType } from "zod";
import { HONEYPOT_FIELD } from "@/lib/lead-schema";
import type { SubmitResult } from "@/lib/leads";

export type LeadField =
  | {
      name: string;
      label: string;
      kind: "text" | "email" | "tel";
      autoComplete?: string;
      hint?: string;
      required?: boolean;
      half?: boolean;
    }
  | { name: string; label: string; kind: "textarea"; hint?: string; required?: boolean; rows?: number }
  | { name: string; label: string; kind: "choice"; options: readonly { value: string; label: string }[]; required?: boolean };

type Props = {
  /** Unique per form; keys the saved draft in this browser tab. */
  id: string;
  fields: LeadField[];
  schema: ZodType;
  submitLabel: string;
  pendingLabel: string;
  successTitle: string;
  successBody: string;
  action: (input: Record<string, string>) => Promise<SubmitResult>;
  /** Shown when the request itself fails (offline, server down). */
  fallback: string;
};

const fieldClass =
  "w-full rounded-sign border-2 border-line bg-white px-3.5 py-2.5 text-base text-ink shadow-[inset_0_1px_2px_rgb(23_40_54/0.06)] transition-colors placeholder:text-slate/70 hover:border-sky-deep focus:border-night focus-visible:outline-offset-1 aria-invalid:border-alarm";

/**
 * A public form that never loses what someone typed: values live in state,
 * survive a failed send, and are kept as a draft in this tab until it goes
 * through. The same Zod schema checks fields on blur here and for real on the
 * server.
 */
export function LeadForm({ id, fields, schema, submitLabel, pendingLabel, successTitle, successBody, action, fallback }: Props) {
  const empty = Object.fromEntries(fields.map((f) => [f.name, ""]));
  const [values, setValues] = useState<Record<string, string>>(empty);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [sent, setSent] = useState(false);
  const [pending, startTransition] = useTransition();
  const draftKey = `pom-draft:${id}`;
  const formRef = useRef<HTMLFormElement>(null);
  const summaryRef = useRef<HTMLDivElement>(null);
  const successRef = useRef<HTMLHeadingElement>(null);
  const uid = useId();

  // Restore a draft from earlier in this tab (a refresh or a dropped connection).
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(draftKey);
      if (!saved) return;
      const parsed: unknown = JSON.parse(saved);
      if (parsed && typeof parsed === "object") {
        const restored: Record<string, string> = {};
        for (const f of fields) {
          const v = (parsed as Record<string, unknown>)[f.name];
          if (typeof v === "string") restored[f.name] = v;
        }
        // eslint-disable-next-line react-hooks/set-state-in-effect -- sessionStorage only exists in the browser, after hydration
        setValues((prev) => ({ ...prev, ...restored }));
      }
    } catch {
      // A blocked or corrupt draft just means starting fresh.
    }
    // Run once on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (sent) successRef.current?.focus();
  }, [sent]);

  function update(name: string, value: string) {
    const next = { ...values, [name]: value };
    setValues(next);
    try {
      sessionStorage.setItem(draftKey, JSON.stringify(next));
    } catch {
      // Private mode can refuse storage; the form still works.
    }
    // Once a field has an error, clear it as soon as the value is fixed.
    if (errors[name]) checkField(name, next);
  }

  function checkField(name: string, current = values) {
    const result = schema.safeParse(current);
    const issue = result.success ? undefined : result.error.issues.find((i) => i.path[0] === name);
    setErrors((prev) => {
      const next = { ...prev };
      if (issue) next[name] = issue.message;
      else delete next[name];
      return next;
    });
  }

  function focusFirstError(errs: Record<string, string>) {
    const first = fields.find((f) => errs[f.name]);
    if (!first) return;
    const el = formRef.current?.querySelector<HTMLElement>(`[name="${first.name}"]`);
    el?.focus();
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError("");
    const result = schema.safeParse(values);
    if (!result.success) {
      const errs: Record<string, string> = {};
      for (const issue of result.error.issues) errs[String(issue.path[0])] ??= issue.message;
      setErrors(errs);
      focusFirstError(errs);
      return;
    }
    const honeypot = new FormData(e.currentTarget).get(HONEYPOT_FIELD);
    startTransition(async () => {
      try {
        const res = await action({ ...values, [HONEYPOT_FIELD]: typeof honeypot === "string" ? honeypot : "" });
        if (res.ok) {
          try {
            sessionStorage.removeItem(draftKey);
          } catch {}
          setSent(true);
          return;
        }
        setErrors(res.fieldErrors ?? {});
        setFormError(res.message);
        if (res.fieldErrors && Object.keys(res.fieldErrors).length) focusFirstError(res.fieldErrors);
        else summaryRef.current?.focus();
      } catch {
        setFormError(fallback);
        summaryRef.current?.focus();
      }
    });
  }

  if (sent) {
    return (
      <div role="status" className="rounded-sign border-2 border-pine bg-white p-6 sm:p-8">
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-10 text-pine" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" />
          <path d="m7.5 12.5 3 3 6-6.5" />
        </svg>
        <h2 ref={successRef} tabIndex={-1} className="type-headline mt-4 text-2xl text-night">
          {successTitle}
        </h2>
        <p className="mt-2 text-lg text-ink">{successBody}</p>
      </div>
    );
  }

  const errorCount = Object.keys(errors).length;

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate aria-describedby={formError ? `${uid}-summary` : undefined} className="grid gap-5 sm:grid-cols-2">
      <div ref={summaryRef} tabIndex={-1} id={`${uid}-summary`} aria-live="polite" className="sm:col-span-2 empty:hidden">
        {formError ? (
          <p className="flex gap-2 rounded-sign border-l-4 border-alarm bg-alarm/10 px-4 py-3 text-ink">
            <ErrorIcon />
            <span>{formError}</span>
          </p>
        ) : null}
      </div>

      {fields.map((f) => {
        const fid = `${uid}-${f.name}`;
        const err = errors[f.name];
        const hintId = "hint" in f && f.hint ? `${fid}-hint` : undefined;
        const errId = err ? `${fid}-error` : undefined;
        const describedBy = [hintId, errId].filter(Boolean).join(" ") || undefined;
        const optional = !f.required ? <span className="font-normal text-slate"> (optional)</span> : null;
        const span = f.kind === "textarea" || f.kind === "choice" || !("half" in f && f.half) ? "sm:col-span-2" : "";

        if (f.kind === "choice") {
          return (
            <fieldset key={f.name} className={span} aria-describedby={describedBy}>
              <legend className="mb-2 font-bold text-night">
                {f.label}
                {optional}
              </legend>
              <div className="flex flex-wrap gap-2">
                {f.options.map((o) => (
                  <label
                    key={o.value}
                    className="relative inline-flex min-h-11 cursor-pointer items-center rounded-pill border-2 border-line bg-white px-4 py-2 text-[0.95rem] text-ink transition-colors hover:border-sky-deep has-checked:border-night has-checked:bg-night has-checked:text-white has-focus-visible:shadow-[0_0_0_6px_var(--color-night)] has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-sun"
                  >
                    <input
                      type="radio"
                      name={f.name}
                      value={o.value}
                      checked={values[f.name] === o.value}
                      onChange={(e) => update(f.name, e.target.value)}
                      className="sr-only"
                    />
                    {o.label}
                  </label>
                ))}
              </div>
              {err ? <FieldError id={errId!}>{err}</FieldError> : null}
            </fieldset>
          );
        }

        return (
          <div key={f.name} className={span}>
            <label htmlFor={fid} className="mb-1.5 block font-bold text-night">
              {f.label}
              {optional}
            </label>
            {hintId ? (
              <p id={hintId} className="-mt-0.5 mb-2 text-[0.95rem] text-slate">
                {"hint" in f ? f.hint : null}
              </p>
            ) : null}
            {f.kind === "textarea" ? (
              <textarea
                id={fid}
                name={f.name}
                rows={f.rows ?? 6}
                value={values[f.name]}
                onChange={(e) => update(f.name, e.target.value)}
                onBlur={() => values[f.name] && checkField(f.name)}
                aria-invalid={err ? true : undefined}
                aria-describedby={describedBy}
                aria-required={f.required || undefined}
                className={`${fieldClass} min-h-36 resize-y`}
              />
            ) : (
              <input
                id={fid}
                name={f.name}
                type={f.kind}
                inputMode={f.kind === "tel" ? "tel" : f.kind === "email" ? "email" : undefined}
                autoComplete={f.autoComplete}
                value={values[f.name]}
                onChange={(e) => update(f.name, e.target.value)}
                onBlur={() => values[f.name] && checkField(f.name)}
                aria-invalid={err ? true : undefined}
                aria-describedby={describedBy}
                aria-required={f.required || undefined}
                spellCheck={f.kind === "email" ? false : undefined}
                className={fieldClass}
              />
            )}
            {err ? <FieldError id={errId!}>{err}</FieldError> : null}
          </div>
        );
      })}

      {/* People never see this; bots fill it in. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor={`${uid}-hp`}>Leave this empty</label>
        <input id={`${uid}-hp`} type="text" name={HONEYPOT_FIELD} tabIndex={-1} autoComplete="off" defaultValue="" />
      </div>

      <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
        <button type="submit" disabled={pending} aria-disabled={pending} className="btn btn-sun px-7 text-lg disabled:cursor-progress disabled:opacity-80">
          {pending ? pendingLabel : submitLabel}
        </button>
        {errorCount > 0 && !formError ? (
          <p className="text-[0.95rem] text-alarm" aria-live="polite">
            {errorCount === 1 ? "One field needs a fix." : `${errorCount} fields need a fix.`}
          </p>
        ) : null}
      </div>
    </form>
  );
}

function FieldError({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <p id={id} className="mt-1.5 flex items-start gap-1.5 text-[0.95rem] font-medium text-alarm">
      <ErrorIcon />
      <span>{children}</span>
    </p>
  );
}

function ErrorIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" className="mt-0.5 size-4.5 shrink-0" fill="currentColor">
      <path d="M10 1.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17Zm-.9 4.25h1.8v5.5H9.1v-5.5Zm.9 9.1a1.15 1.15 0 1 1 0-2.3 1.15 1.15 0 0 1 0 2.3Z" />
    </svg>
  );
}
