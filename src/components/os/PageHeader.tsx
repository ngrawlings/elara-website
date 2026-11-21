import type { ReactNode } from "react";

type Props = {
  eyebrow: string;
  title: string;
  lede?: string;
  children?: ReactNode;
};

export function PageHeader({ eyebrow, title, lede, children }: Props) {
  return (
    <div className="page-header">
      <p className="eyebrow">{eyebrow}</p>
      <h1 className="page-title">{title}</h1>
      {lede ? <p className="page-lede">{lede}</p> : null}
      {children}
    </div>
  );
}
