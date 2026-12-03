import type { Lang } from "@/i18n/config";
import type { Age } from "@/lib/system/map";
import { systemCopy } from "./copy";

/** Which source commit a text was checked against, and the commit its interface facts come from when that differs. */
export function AgeNote({ lang, age, facts }: { lang: Lang; age: Age; facts: { commit: string; date: string } }) {
  const t = systemCopy[lang];
  const same = age.commit === facts.commit;
  return (
    <p className="sys-note">
      {same ? t.age : t.checked} <code>{age.commit}</code> · {t.date(age.date)}
      {age.changed ? <strong className="sys-stale">{t.changed(age.changed)}</strong> : null}
      {same ? null : <> · {t.places} <code>{facts.commit}</code> · {t.date(facts.date)}</>}
    </p>
  );
}
