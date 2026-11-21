import type { HTMLAttributes } from "react";

type GlassPanelProps = HTMLAttributes<HTMLDivElement> & {
  variant?: "default" | "strong" | "subtle";
};

export function GlassPanel({
  className = "",
  variant = "default",
  ...props
}: GlassPanelProps) {
  return (
    <div
      className={`glass-panel glass-panel--${variant} ${className}`.trim()}
      {...props}
    />
  );
}
