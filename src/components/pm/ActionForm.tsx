"use client";

import { startTransition, useActionState, type ReactNode } from "react";
import type { PmState } from "@/app/[lang]/projects/actions";

/**
 * A form for one of the tracker's Server Actions that shows its error and, unlike a plain action form,
 * does not clear what was typed when the action reports a problem. Works without JavaScript too.
 */
export function ActionForm({
  action,
  children,
  submit,
  className = "pm-form",
}: {
  action: (state: PmState, f: FormData) => Promise<PmState>;
  children: ReactNode;
  submit: string;
  className?: string;
}) {
  const [state, dispatch, pending] = useActionState(action, undefined);
  return (
    <form
      action={dispatch}
      className={className}
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => dispatch(data));
      }}
    >
      {children}
      {state?.error ? (
        <p className="forum-error" role="alert">
          {state.error}
        </p>
      ) : null}
      <button className="button button--primary pm-submit" disabled={pending}>
        {pending ? "Saving…" : submit}
      </button>
    </form>
  );
}
