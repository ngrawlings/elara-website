import { STATUS_LABEL, type Status } from "@/content/elara-os/types";
import type { Lang } from "@/i18n/config";

export function StatusBadge({ status, lang }: { status: Status; lang: Lang }) {
  return (
    <span className={`status-badge status-badge--${status}`}>
      <i aria-hidden="true" />
      {STATUS_LABEL[lang][status]}
    </span>
  );
}
