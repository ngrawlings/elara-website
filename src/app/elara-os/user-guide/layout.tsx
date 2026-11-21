import { GuideSidebar } from "@/components/os/GuideSidebar";
import { guideSidebar } from "@/content/elara-os";

export default function UserGuideLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="doc-layout">
      <GuideSidebar groups={guideSidebar()} />
      <div className="doc-article">{children}</div>
    </div>
  );
}
