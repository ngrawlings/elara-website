"use client";

import { useActionState } from "react";
import {
  completeGoogleSignupAction,
  createTokenAction,
  resendVerificationAction,
  newTopicAction,
  registerAction,
  replyAction,
  signInAction,
  type FormState,
} from "@/app/[lang]/elara-os/community/actions";
import { communityCopy } from "@/app/[lang]/elara-os/community/copy";
import type { Lang } from "@/i18n/config";

type Cat = { slug: string; name: string };

function ErrorLine({ lang, state }: { lang: Lang; state: FormState }) {
  const t = communityCopy[lang];
  return (
    <p className="forum-error" role="alert" aria-live="polite">
      {state?.error ? t.errors[state.error] : null}
    </p>
  );
}

function Field({ label, hint, children, id }: { label: string; hint?: string; id: string; children: React.ReactNode }) {
  return (
    <div className="forum-field">
      <label htmlFor={id}>{label}</label>
      {children}
      {hint ? <small id={`${id}-hint`}>{hint}</small> : null}
    </div>
  );
}

export function RegisterForm({ lang, next }: { lang: Lang; next: string }) {
  const t = communityCopy[lang];
  const [state, action, pending] = useActionState(registerAction, undefined);
  return (
    <form action={action} className="forum-form">
      <input type="hidden" name="lang" value={lang} />
      <input type="hidden" name="next" value={next} />
      <div className="forum-hp" aria-hidden="true">
        <label>
          Website <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <Field id="r-user" label={t.form.username} hint={t.form.usernameHint}>
        <input id="r-user" name="username" required minLength={3} maxLength={24} pattern="[A-Za-z0-9_\-]+" autoComplete="username" defaultValue={state?.values?.username} aria-describedby="r-user-hint" />
      </Field>
      <Field id="r-email" label={t.form.email} hint={t.form.emailHint}>
        <input id="r-email" name="email" type="email" required maxLength={254} autoComplete="email" defaultValue={state?.values?.email} aria-describedby="r-email-hint" />
      </Field>
      <Field id="r-pass" label={t.form.password} hint={t.form.passwordHint}>
        <input id="r-pass" name="password" type="password" required minLength={10} maxLength={200} autoComplete="new-password" aria-describedby="r-pass-hint" />
      </Field>
      <p className="forum-note">{t.form.rules}</p>
      <ErrorLine lang={lang} state={state} />
      <button className="button button--primary" disabled={pending}>
        {pending ? t.form.sending : t.form.create}
      </button>
    </form>
  );
}

export function SignInForm({ lang, next }: { lang: Lang; next: string }) {
  const t = communityCopy[lang];
  const [state, action, pending] = useActionState(signInAction, undefined);
  return (
    <form action={action} className="forum-form">
      <input type="hidden" name="lang" value={lang} />
      <input type="hidden" name="next" value={next} />
      <Field id="l-login" label={t.form.login}>
        <input id="l-login" name="login" required maxLength={254} autoComplete="username" defaultValue={state?.values?.login} />
      </Field>
      <Field id="l-pass" label={t.form.password}>
        <input id="l-pass" name="password" type="password" required maxLength={200} autoComplete="current-password" />
      </Field>
      <ErrorLine lang={lang} state={state} />
      <button className="button button--primary" disabled={pending}>
        {pending ? t.form.sending : t.form.signInButton}
      </button>
    </form>
  );
}

export function TopicForm({ lang, categories, category, canPoll }: { lang: Lang; categories: Cat[]; category?: string; canPoll?: boolean }) {
  const t = communityCopy[lang];
  const [state, action, pending] = useActionState(newTopicAction, undefined);
  return (
    <form action={action} className="forum-form">
      <input type="hidden" name="lang" value={lang} />
      <Field id="n-title" label={t.form.title} hint={t.form.titleHint}>
        <input id="n-title" name="title" required minLength={8} maxLength={140} defaultValue={state?.values?.title} aria-describedby="n-title-hint" />
      </Field>
      <Field id="n-cat" label={t.form.category}>
        <select id="n-cat" name="category" required defaultValue={state?.values?.category ?? category ?? ""}>
          <option value="" disabled>
            —
          </option>
          {categories.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
      </Field>
      <Field id="n-body" label={t.form.body} hint={t.form.bodyHint}>
        <textarea id="n-body" name="body" required minLength={10} maxLength={20000} rows={12} defaultValue={state?.values?.body} aria-describedby="n-body-hint" />
      </Field>
      <p className="forum-note">{t.formatHelp}</p>
      {canPoll ? (
        <details className="forum-poll-create" open={!!state?.values?.poll_question || category === "polls"}>
          <summary>{t.poll.create}</summary>
          <Field id="n-pq" label={t.poll.question}>
            <input id="n-pq" name="poll_question" maxLength={200} defaultValue={state?.values?.poll_question} />
          </Field>
          <Field id="n-po" label={t.poll.options}>
            <textarea id="n-po" name="poll_options" rows={6} defaultValue={state?.values?.poll_options} />
          </Field>
          <label className="forum-check">
            <input type="checkbox" name="poll_multi" /> {t.poll.multi}
          </label>
          <Field id="n-pc" label={t.poll.closesAt}>
            <input id="n-pc" name="poll_closes" type="date" defaultValue={state?.values?.poll_closes} />
          </Field>
        </details>
      ) : null}
      <ErrorLine lang={lang} state={state} />
      <button className="button button--primary" disabled={pending}>
        {pending ? t.form.sending : t.form.post}
      </button>
    </form>
  );
}

export function ReplyForm({ lang, topicId }: { lang: Lang; topicId: number }) {
  const t = communityCopy[lang];
  const [state, action, pending] = useActionState(replyAction, undefined);
  return (
    <form action={action} className="forum-form">
      <input type="hidden" name="lang" value={lang} />
      <input type="hidden" name="topic" value={topicId} />
      <Field id="reply-body" label={t.replyHeading}>
        <textarea id="reply-body" name="body" required minLength={10} maxLength={20000} rows={8} defaultValue={state?.values?.body} />
      </Field>
      <p className="forum-note">{t.formatHelp}</p>
      <ErrorLine lang={lang} state={state} />
      <button className="button button--primary" disabled={pending}>
        {pending ? t.form.sending : t.replyButton}
      </button>
    </form>
  );
}

export function TokenForm({ lang }: { lang: Lang }) {
  const t = communityCopy[lang].admin;
  const [state, action, pending] = useActionState(createTokenAction, undefined);
  return (
    <form action={action} className="forum-form forum-form--inline">
      <Field id="tok-label" label={t.tokenLabel}>
        <input id="tok-label" name="label" maxLength={60} defaultValue="claude" />
      </Field>
      <button className="button button--secondary" disabled={pending}>
        {t.createToken}
      </button>
      {state?.token ? (
        <p className="forum-token">
          {t.tokenCreated} <code>{state.token}</code>
        </p>
      ) : null}
    </form>
  );
}

export function GoogleSignupForm({ lang, suggestion }: { lang: Lang; suggestion: string }) {
  const t = communityCopy[lang];
  const [state, action, pending] = useActionState(completeGoogleSignupAction, undefined);
  return (
    <form action={action} className="forum-form">
      <input type="hidden" name="lang" value={lang} />
      <Field id="g-user" label={t.form.username} hint={t.form.usernameHint}>
        <input id="g-user" name="username" required minLength={3} maxLength={24} pattern="[A-Za-z0-9_\-]+" autoComplete="username" defaultValue={state?.values?.username ?? suggestion} aria-describedby="g-user-hint" />
      </Field>
      <p className="forum-note">{t.form.rules}</p>
      <ErrorLine lang={lang} state={state} />
      <button className="button button--primary" disabled={pending}>
        {pending ? t.form.sending : t.googleAuth.create}
      </button>
    </form>
  );
}

export function ResendVerificationForm({ lang }: { lang: Lang }) {
  const t = communityCopy[lang];
  const [state, action, pending] = useActionState(resendVerificationAction, undefined);
  return (
    <form action={action} className="forum-form">
      <input type="hidden" name="lang" value={lang} />
      {state?.sent ? (
        <p className="forum-flash" role="status">
          {t.account.resent}
        </p>
      ) : null}
      <ErrorLine lang={lang} state={state} />
      <button className="button button--secondary" disabled={pending}>
        {t.account.resend}
      </button>
    </form>
  );
}
